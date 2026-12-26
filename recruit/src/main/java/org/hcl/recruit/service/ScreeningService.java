package org.hcl.recruit.service;

import lombok.RequiredArgsConstructor;
import org.hcl.recruit.ai.AiClient;
import org.hcl.recruit.ai.AiEvaluationRequest;
import org.hcl.recruit.ai.AiEvaluationResult;
import org.hcl.recruit.ai.AiQuestionsRequest;
import org.hcl.recruit.dto.request.ApplicationStatusUpdateRequest;
import org.hcl.recruit.dto.response.BatchFileOutcomeResponse;
import org.hcl.recruit.dto.response.BatchScreeningResponse;
import org.hcl.recruit.dto.response.ScreeningResultResponse;
import org.hcl.recruit.dto.response.StatusHistoryResponse;
import org.hcl.recruit.entity.*;
import org.hcl.recruit.exception.AiEvaluationException;
import org.hcl.recruit.exception.InvalidFileException;
import org.hcl.recruit.exception.ResourceNotFoundException;
import org.hcl.recruit.exception.UnauthorizedActionException;
import org.hcl.recruit.parser.ResumeParser;
import org.hcl.recruit.repository.*;
import org.hcl.recruit.security.CustomUserDetails;
import org.hcl.recruit.storage.FileStorageService;
import org.hcl.recruit.storage.StoredFileMetadata;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ScreeningService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final ResumeDocumentRepository resumeDocumentRepository;
    private final ScreeningResultRepository screeningResultRepository;
    private final ApplicationStatusHistoryRepository statusHistoryRepository;
    private final FileStorageService fileStorageService;
    private final ResumeParser resumeParser;
    private final AiClient aiClient;

    @Transactional
    public ScreeningResultResponse screenSingle(
            Long jobId,
            MultipartFile resumeFile,
            Long hrUserId,
            String applicantName,
            String applicantEmail
    ) {
        JobPosting job = findJobOwnedByHr(jobId, hrUserId);
        ScreeningResult result = processHrResumeUpload(job, resumeFile, applicantName, applicantEmail);
        return toResponse(result, true);
    }

    @Transactional
    public BatchScreeningResponse screenBatch(Long jobId, List<MultipartFile> resumeFiles, Long hrUserId) {
        if (resumeFiles == null || resumeFiles.isEmpty()) {
            throw new InvalidFileException("At least one resume file is required for batch screening");
        }
        JobPosting job = findJobOwnedByHr(jobId, hrUserId);

        List<BatchFileOutcomeResponse> outcomes = new ArrayList<>();
        int succeeded = 0;
        int failed = 0;

        for (MultipartFile file : resumeFiles) {
            String fileName = file != null && file.getOriginalFilename() != null
                    ? file.getOriginalFilename()
                    : "unknown";
            try {
                ScreeningResult result = processHrResumeUpload(job, file, null, null);
                boolean aiOk = result.getScreeningStatus() == ScreeningStatus.COMPLETED;
                if (aiOk) {
                    succeeded++;
                } else {
                    failed++;
                }
                outcomes.add(new BatchFileOutcomeResponse(
                        result.getResumeDocument().getOriginalFileName(),
                        aiOk,
                        result.getId(),
                        result.getScreeningStatus(),
                        result.getMatchScore(),
                        result.getErrorMessage()
                ));
            } catch (RuntimeException ex) {
                failed++;
                outcomes.add(new BatchFileOutcomeResponse(
                        fileName,
                        false,
                        null,
                        ScreeningStatus.FAILED,
                        null,
                        truncate(ex.getMessage(), 500)
                ));
            }
        }

        return new BatchScreeningResponse(jobId, resumeFiles.size(), succeeded, failed, outcomes);
    }

    @Transactional
    public BatchScreeningResponse analyzePending(Long jobId, Long hrUserId) {
        JobPosting job = findJobOwnedByHr(jobId, hrUserId);
        List<ScreeningResult> pendingResults = screeningResultRepository.findByJobIdAndScreeningStatusIn(
                jobId,
                List.of(ScreeningStatus.PENDING, ScreeningStatus.FAILED)
        );

        List<BatchFileOutcomeResponse> outcomes = new ArrayList<>();
        int succeeded = 0;
        int failed = 0;

        for (ScreeningResult result : pendingResults) {
            String originalName = result.getResumeDocument().getOriginalFileName();
            try {
                byte[] fileBytes = fileStorageService.loadBytes(result.getResumeDocument().getStoredFileKey());
                String resumeText = resumeParser.extractText(fileBytes, originalName);
                evaluateAndPersist(result, job, resumeText);
            } catch (RuntimeException ex) {
                result.setScreeningStatus(ScreeningStatus.FAILED);
                result.setErrorMessage(truncate(ex.getMessage(), 500));
                screeningResultRepository.save(result);
            }

            boolean aiOk = result.getScreeningStatus() == ScreeningStatus.COMPLETED;
            if (aiOk) {
                succeeded++;
            } else {
                failed++;
            }
            outcomes.add(new BatchFileOutcomeResponse(
                    originalName,
                    aiOk,
                    result.getId(),
                    result.getScreeningStatus(),
                    result.getMatchScore(),
                    result.getErrorMessage()
            ));
        }

        return new BatchScreeningResponse(jobId, pendingResults.size(), succeeded, failed, outcomes);
    }

    @Transactional(readOnly = true)
    public Page<ScreeningResultResponse> getRankedCandidates(Long jobId, Long hrUserId, Pageable pageable) {
        findJobOwnedByHr(jobId, hrUserId);
        return screeningResultRepository
                .findByJobIdOrderByMatchScoreDescScreenedAtDesc(jobId, pageable)
                .map(result -> toResponse(result, true));
    }

    @Transactional(readOnly = true)
    public ScreeningResultResponse getResultById(Long resultId, CustomUserDetails currentUser) {
        ScreeningResult result = findResultOrThrow(resultId);
        boolean isOwningHr = checkResultAccess(result, currentUser);
        return toResponse(result, isOwningHr);
    }

    @Transactional(readOnly = true)
    public ResumeDownloadData loadResumeForDownload(Long resultId, CustomUserDetails currentUser) {
        ScreeningResult result = findResultOrThrow(resultId);
        checkResultAccess(result, currentUser);
        ResumeDocument doc = result.getResumeDocument();
        byte[] bytes = fileStorageService.loadBytes(doc.getStoredFileKey());
        return new ResumeDownloadData(bytes, doc.getOriginalFileName(), doc.getContentType());
    }

    private boolean checkResultAccess(ScreeningResult result, CustomUserDetails currentUser) {
        boolean isOwningHr = currentUser.getRole() == Role.HR
                && result.getJob().getRecruiter().getId().equals(currentUser.getId());
        boolean isOwningCandidate = currentUser.getRole() == Role.CANDIDATE
                && result.getCandidate() != null
                && result.getCandidate().getId().equals(currentUser.getId());

        if (!isOwningHr && !isOwningCandidate) {
            throw new UnauthorizedActionException("You do not have permission to access this screening result");
        }
        return isOwningHr;
    }

    public record ResumeDownloadData(byte[] bytes, String originalFileName, String contentType) {
    }

    @Transactional
    public List<String> getOrGenerateInterviewQuestions(Long resultId, Long hrUserId) {
        ScreeningResult result = findResultOwnedByHr(resultId, hrUserId);
        if (result.getInterviewQuestions() != null && !result.getInterviewQuestions().isEmpty()) {
            return result.getInterviewQuestions();
        }

        byte[] fileBytes = fileStorageService.loadBytes(result.getResumeDocument().getStoredFileKey());
        String resumeText = resumeParser.extractText(fileBytes, result.getResumeDocument().getOriginalFileName());
        JobPosting job = result.getJob();

        AiQuestionsRequest aiReq = new AiQuestionsRequest(
                job.getTitle(),
                job.getRequiredSkills(),
                safeList(result.getMatchedSkills()),
                safeList(result.getMissingSkills()),
                resumeText
        );

        List<String> questions = aiClient.generateInterviewQuestions(aiReq);
        result.setInterviewQuestions(questions);
        screeningResultRepository.save(result);
        return questions;
    }

    @Transactional
    public ScreeningResultResponse updateApplicationStatus(
            Long resultId,
            ApplicationStatusUpdateRequest request,
            Long hrUserId
    ) {
        ScreeningResult result = findResultOwnedByHr(resultId, hrUserId);
        User hrUser = userRepository.findById(hrUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));

        ApplicationStatus oldStatus = result.getApplicationStatus();
        ApplicationStatus newStatus = request.applicationStatus();

        result.setApplicationStatus(newStatus);
        ScreeningResult saved = screeningResultRepository.save(result);

        if (oldStatus != newStatus || (request.note() != null && !request.note().isBlank())) {
            ApplicationStatusHistory history = ApplicationStatusHistory.builder()
                    .screeningResult(saved)
                    .changedBy(hrUser)
                    .oldStatus(oldStatus)
                    .newStatus(newStatus)
                    .note(trimToNull(request.note()))
                    .build();
            statusHistoryRepository.save(history);
        }

        return toResponse(saved, true);
    }

    @Transactional(readOnly = true)
    public List<StatusHistoryResponse> getStatusHistory(Long resultId, Long hrUserId) {
        findResultOwnedByHr(resultId, hrUserId);
        return statusHistoryRepository.findByScreeningResultIdOrderByChangedAtDesc(resultId)
                .stream()
                .map(h -> new StatusHistoryResponse(
                        h.getId(),
                        h.getOldStatus(),
                        h.getNewStatus(),
                        h.getChangedBy().getFullName(),
                        h.getNote(),
                        h.getChangedAt()
                ))
                .toList();
    }

    public ScreeningResult evaluateAndPersist(ScreeningResult result, JobPosting job, String resumeText) {
        result.setScreeningStatus(ScreeningStatus.PROCESSING);
        try {
            AiEvaluationRequest aiRequest = new AiEvaluationRequest(
                    job.getTitle(),
                    job.getDescription(),
                    job.getRequiredSkills(),
                    job.getExperienceLevel(),
                    job.getMinExperienceMonths(),
                    resumeText
            );
            AiEvaluationResult aiResult = aiClient.evaluateResume(aiRequest);

            result.setMatchScore(aiResult.matchScore());
            result.setMatchedSkills(safeList(aiResult.matchedSkills()));
            result.setMissingSkills(safeList(aiResult.missingSkills()));
            result.setExplanation(aiResult.explanation());
            result.setImprovementTips(safeList(aiResult.improvementTips()));
            if (isBlank(result.getApplicantName()) && !isBlank(aiResult.applicantName())) {
                result.setApplicantName(truncate(aiResult.applicantName().trim(), 120));
            }
            if (isBlank(result.getApplicantEmail()) && !isBlank(aiResult.applicantEmail())) {
                result.setApplicantEmail(truncate(aiResult.applicantEmail().trim(), 180));
            }
            result.setScreeningStatus(ScreeningStatus.COMPLETED);
            result.setErrorMessage(null);
            result.setScreenedAt(Instant.now());
        } catch (AiEvaluationException ex) {
            result.setScreeningStatus(ScreeningStatus.FAILED);
            result.setErrorMessage(truncate(ex.getMessage(), 500));
        }

        return screeningResultRepository.save(result);
    }

    public ScreeningResultResponse toResponse(ScreeningResult r, boolean includeHrFields) {
        return new ScreeningResultResponse(
                r.getId(),
                r.getJob().getId(),
                r.getJob().getTitle(),
                r.getCandidate() != null ? r.getCandidate().getId() : null,
                r.getApplicantName(),
                r.getApplicantEmail(),
                r.getResumeDocument().getOriginalFileName(),
                r.getMatchScore(),
                safeList(r.getMatchedSkills()),
                safeList(r.getMissingSkills()),
                r.getExplanation(),
                safeList(r.getImprovementTips()),
                includeHrFields ? r.getInterviewQuestions() : null,
                r.getApplicationStatus(),
                r.getScreeningStatus(),
                includeHrFields ? r.getErrorMessage() : null,
                r.getScreenedAt(),
                r.getCreatedAt()
        );
    }

    private ScreeningResult processHrResumeUpload(
            JobPosting job,
            MultipartFile file,
            String applicantName,
            String applicantEmail
    ) {
        StoredFileMetadata meta = fileStorageService.store(file);
        byte[] bytes = fileStorageService.loadBytes(meta.storedFileKey());
        String resumeText = resumeParser.extractText(bytes, meta.originalFileName());

        ResumeDocument doc = ResumeDocument.builder()
                .candidate(null)
                .originalFileName(meta.originalFileName())
                .storedFileKey(meta.storedFileKey())
                .contentType(meta.contentType())
                .fileSizeBytes(meta.fileSizeBytes())
                .sha256Hash(meta.sha256Hash())
                .build();
        ResumeDocument savedDoc = resumeDocumentRepository.save(doc);

        ScreeningResult result = ScreeningResult.builder()
                .job(job)
                .candidate(null)
                .applicantName(trimToNull(applicantName))
                .applicantEmail(trimToNull(applicantEmail))
                .resumeDocument(savedDoc)
                .applicationStatus(ApplicationStatus.APPLIED)
                .screeningStatus(ScreeningStatus.PENDING)
                .build();
        ScreeningResult savedResult = screeningResultRepository.save(result);

        return evaluateAndPersist(savedResult, job, resumeText);
    }

    private JobPosting findJobOwnedByHr(Long jobId, Long hrUserId) {
        JobPosting job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));
        if (!job.getRecruiter().getId().equals(hrUserId)) {
            throw new UnauthorizedActionException("You do not have permission to screen or manage this job");
        }
        return job;
    }

    private ScreeningResult findResultOrThrow(Long resultId) {
        return screeningResultRepository.findById(resultId)
                .orElseThrow(() -> new ResourceNotFoundException("Screening result not found with id: " + resultId));
    }

    private ScreeningResult findResultOwnedByHr(Long resultId, Long hrUserId) {
        ScreeningResult result = findResultOrThrow(resultId);
        if (!result.getJob().getRecruiter().getId().equals(hrUserId)) {
            throw new UnauthorizedActionException("You do not have permission to manage this applicant result");
        }
        return result;
    }

    private List<String> safeList(List<String> list) {
        return list == null ? List.of() : list;
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private String truncate(String text, int maxLength) {
        if (text == null) return null;
        return text.length() <= maxLength ? text : text.substring(0, maxLength);
    }
}
