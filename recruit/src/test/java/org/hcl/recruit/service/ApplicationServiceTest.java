package org.hcl.recruit.service;

import org.hcl.recruit.ai.AiClient;
import org.hcl.recruit.ai.AiEvaluationResult;
import org.hcl.recruit.dto.response.ScreeningResultResponse;
import org.hcl.recruit.entity.*;
import org.hcl.recruit.exception.AiEvaluationException;
import org.hcl.recruit.exception.DuplicateResourceException;
import org.hcl.recruit.parser.ResumeParser;
import org.hcl.recruit.repository.JobRepository;
import org.hcl.recruit.repository.ResumeDocumentRepository;
import org.hcl.recruit.repository.ScreeningResultRepository;
import org.hcl.recruit.repository.UserRepository;
import org.hcl.recruit.storage.FileStorageService;
import org.hcl.recruit.storage.StoredFileMetadata;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ApplicationServiceTest {

    @Mock private JobRepository jobRepository;
    @Mock private UserRepository userRepository;
    @Mock private ResumeDocumentRepository resumeDocumentRepository;
    @Mock private ScreeningResultRepository screeningResultRepository;
    @Mock private org.hcl.recruit.repository.ApplicationStatusHistoryRepository historyRepository;
    @Mock private FileStorageService fileStorageService;
    @Mock private ResumeParser resumeParser;
    @Mock private AiClient aiClient;

    private ScreeningService screeningService;
    private ApplicationService applicationService;

    @BeforeEach
    void setUp() {
        screeningService = new ScreeningService(
                jobRepository,
                userRepository,
                resumeDocumentRepository,
                screeningResultRepository,
                historyRepository,
                fileStorageService,
                resumeParser,
                aiClient
        );
        applicationService = new ApplicationService(
                jobRepository,
                userRepository,
                resumeDocumentRepository,
                screeningResultRepository,
                fileStorageService,
                resumeParser,
                screeningService
        );
    }

    @Test
    void applyToActiveJobEvaluatesAndHidesHrInterviewQuestions() {
        User hr = User.builder().id(1L).fullName("HR Lead").role(Role.HR).build();
        User candidate = User.builder().id(2L).fullName("Aayush").email("aayush@test.com").role(Role.CANDIDATE).build();
        JobPosting job = JobPosting.builder()
                .id(10L).recruiter(hr).title("Java Dev").description("Spring Boot")
                .requiredSkills(List.of("Java")).jobStatus(JobStatus.ACTIVE).build();
        MockMultipartFile file = new MockMultipartFile("resume", "cv.pdf", "application/pdf", new byte[]{1, 2, 3});

        when(jobRepository.findById(10L)).thenReturn(Optional.of(job));
        when(screeningResultRepository.existsByJobIdAndCandidateId(10L, 2L)).thenReturn(false);
        when(userRepository.findById(2L)).thenReturn(Optional.of(candidate));
        when(fileStorageService.store(file)).thenReturn(
                new StoredFileMetadata("cv.pdf", "uuid.pdf", "application/pdf", 3, "abc")
        );
        when(fileStorageService.loadBytes("uuid.pdf")).thenReturn(new byte[]{1, 2, 3});
        when(resumeParser.extractText(any(), any())).thenReturn("Java Spring Boot resume content here");
        when(resumeDocumentRepository.save(any())).thenAnswer(inv -> {
            ResumeDocument doc = inv.getArgument(0);
            doc.setId(100L);
            return doc;
        });
        when(screeningResultRepository.save(any())).thenAnswer(inv -> {
            ScreeningResult sr = inv.getArgument(0);
            if (sr.getId() == null) sr.setId(200L);
            return sr;
        });
        when(aiClient.evaluateResume(any())).thenReturn(new AiEvaluationResult(
                new BigDecimal("88.00"),
                List.of("Java"),
                List.of(),
                "Great Java match.",
                List.of("Add metrics"),
                null,
                null
        ));

        ScreeningResultResponse res = applicationService.applyToJob(10L, file, 2L);

        assertEquals(ApplicationStatus.APPLIED, res.applicationStatus());
        assertEquals(ScreeningStatus.COMPLETED, res.screeningStatus());
        assertEquals(new BigDecimal("88.00"), res.matchScore());
        assertNull(res.interviewQuestions());
    }

    @Test
    void applyStillPersistsAsFailedWhenAiErrors() {
        User hr = User.builder().id(1L).fullName("HR").role(Role.HR).build();
        User candidate = User.builder().id(2L).fullName("Aayush").email("a@test.com").role(Role.CANDIDATE).build();
        JobPosting job = JobPosting.builder()
                .id(10L).recruiter(hr).title("Java Dev").description("Spring Boot")
                .requiredSkills(List.of("Java")).jobStatus(JobStatus.ACTIVE).build();
        MockMultipartFile file = new MockMultipartFile("resume", "cv.pdf", "application/pdf", new byte[]{1});

        when(jobRepository.findById(10L)).thenReturn(Optional.of(job));
        when(screeningResultRepository.existsByJobIdAndCandidateId(10L, 2L)).thenReturn(false);
        when(userRepository.findById(2L)).thenReturn(Optional.of(candidate));
        when(fileStorageService.store(file)).thenReturn(
                new StoredFileMetadata("cv.pdf", "uuid.pdf", "application/pdf", 1, "abc")
        );
        when(fileStorageService.loadBytes("uuid.pdf")).thenReturn(new byte[]{1});
        when(resumeParser.extractText(any(), any())).thenReturn("Java Spring Boot resume content here");
        when(resumeDocumentRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(screeningResultRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(aiClient.evaluateResume(any())).thenThrow(new AiEvaluationException("Gemini timeout"));

        ScreeningResultResponse res = applicationService.applyToJob(10L, file, 2L);

        assertEquals(ApplicationStatus.APPLIED, res.applicationStatus());
        assertEquals(ScreeningStatus.FAILED, res.screeningStatus());
        assertNull(res.matchScore());
    }

    @Test
    void duplicateApplicationThrowsConflict() {
        User hr = User.builder().id(1L).role(Role.HR).build();
        JobPosting job = JobPosting.builder().id(10L).recruiter(hr).jobStatus(JobStatus.ACTIVE).build();
        MockMultipartFile file = new MockMultipartFile("resume", "cv.pdf", "application/pdf", new byte[]{1});

        when(jobRepository.findById(10L)).thenReturn(Optional.of(job));
        when(screeningResultRepository.existsByJobIdAndCandidateId(10L, 2L)).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> applicationService.applyToJob(10L, file, 2L));
    }
}
