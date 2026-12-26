package org.hcl.recruit.service;

import lombok.RequiredArgsConstructor;
import org.hcl.recruit.dto.response.ScreeningResultResponse;
import org.hcl.recruit.entity.*;
import org.hcl.recruit.event.ApplicationSubmittedEvent;
import org.hcl.recruit.exception.DuplicateResourceException;
import org.hcl.recruit.exception.ResourceNotFoundException;
import org.hcl.recruit.parser.ResumeParser;
import org.hcl.recruit.repository.JobRepository;
import org.hcl.recruit.repository.ResumeDocumentRepository;
import org.hcl.recruit.repository.ScreeningResultRepository;
import org.hcl.recruit.repository.UserRepository;
import org.hcl.recruit.storage.FileStorageService;
import org.hcl.recruit.storage.StoredFileMetadata;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final ResumeDocumentRepository resumeDocumentRepository;
    private final ScreeningResultRepository screeningResultRepository;
    private final FileStorageService fileStorageService;
    private final ResumeParser resumeParser;
    private final ScreeningService screeningService;
    private final ApplicationEventPublisher eventPublisher;

    @Transactional
    public ScreeningResultResponse applyToJob(Long jobId, MultipartFile resumeFile, Long candidateUserId) {
        JobPosting job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));

        if (!job.isActive()) {
            throw new IllegalStateException("This job is not accepting applications (status: " + job.getJobStatus() + ")");
        }

        if (screeningResultRepository.existsByJobIdAndCandidateId(jobId, candidateUserId)) {
            throw new DuplicateResourceException("You have already applied to this job");
        }

        User candidate = userRepository.findById(candidateUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate account not found"));

        StoredFileMetadata meta = fileStorageService.store(resumeFile);
        byte[] bytes = fileStorageService.loadBytes(meta.storedFileKey());
        String resumeText = resumeParser.extractText(bytes, meta.originalFileName());

        ResumeDocument doc = ResumeDocument.builder()
                .candidate(candidate)
                .originalFileName(meta.originalFileName())
                .storedFileKey(meta.storedFileKey())
                .contentType(meta.contentType())
                .fileSizeBytes(meta.fileSizeBytes())
                .sha256Hash(meta.sha256Hash())
                .build();
        ResumeDocument savedDoc = resumeDocumentRepository.save(doc);

        ScreeningResult result = ScreeningResult.builder()
                .job(job)
                .candidate(candidate)
                .applicantName(candidate.getFullName())
                .applicantEmail(candidate.getEmail())
                .resumeDocument(savedDoc)
                .applicationStatus(ApplicationStatus.APPLIED)
                .screeningStatus(ScreeningStatus.PENDING)
                .build();
        ScreeningResult savedResult = screeningResultRepository.save(result);

        ScreeningResult evaluated = screeningService.evaluateAndPersist(savedResult, job, resumeText);

        eventPublisher.publishEvent(new ApplicationSubmittedEvent(
                evaluated.getId(),
                job.getId(),
                job.getTitle(),
                candidate.getEmail(),
                candidate.getFullName()
        ));

        return screeningService.toResponse(evaluated, false);
    }

    @Transactional(readOnly = true)
    public Page<ScreeningResultResponse> getMyApplications(Long candidateUserId, Pageable pageable) {
        return screeningResultRepository
                .findByCandidateIdOrderByCreatedAtDesc(candidateUserId, pageable)
                .map(result -> screeningService.toResponse(result, false));
    }
}
