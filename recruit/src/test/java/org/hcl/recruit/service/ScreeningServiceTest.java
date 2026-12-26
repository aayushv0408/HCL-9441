package org.hcl.recruit.service;

import org.hcl.recruit.ai.AiClient;
import org.hcl.recruit.dto.request.ApplicationStatusUpdateRequest;
import org.hcl.recruit.dto.response.ScreeningResultResponse;
import org.hcl.recruit.entity.*;
import org.hcl.recruit.exception.UnauthorizedActionException;
import org.hcl.recruit.parser.ResumeParser;
import org.hcl.recruit.repository.*;
import org.hcl.recruit.storage.FileStorageService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ScreeningServiceTest {

    @Mock private JobRepository jobRepository;
    @Mock private UserRepository userRepository;
    @Mock private ResumeDocumentRepository resumeDocumentRepository;
    @Mock private ScreeningResultRepository screeningResultRepository;
    @Mock private ApplicationStatusHistoryRepository historyRepository;
    @Mock private FileStorageService fileStorageService;
    @Mock private ResumeParser resumeParser;
    @Mock private AiClient aiClient;

    private ScreeningService screeningService;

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
    }

    @Test
    void shortlistAndUnshortlistUpdatesStatusAndRecordsHistory() {
        User hr = User.builder().id(1L).fullName("HR Lead").role(Role.HR).build();
        JobPosting job = JobPosting.builder().id(10L).recruiter(hr).title("Java Dev").build();
        ResumeDocument doc = ResumeDocument.builder().id(5L).originalFileName("cv.pdf").build();
        ScreeningResult result = ScreeningResult.builder()
                .id(50L).job(job).resumeDocument(doc).applicationStatus(ApplicationStatus.APPLIED).build();

        when(screeningResultRepository.findById(50L)).thenReturn(Optional.of(result));
        when(userRepository.findById(1L)).thenReturn(Optional.of(hr));
        when(screeningResultRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        ScreeningResultResponse shortlisted = screeningService.updateApplicationStatus(
                50L, new ApplicationStatusUpdateRequest(ApplicationStatus.SHORTLISTED, "Strong match"), 1L
        );
        assertEquals(ApplicationStatus.SHORTLISTED, shortlisted.applicationStatus());

        ScreeningResultResponse unshortlisted = screeningService.updateApplicationStatus(
                50L, new ApplicationStatusUpdateRequest(ApplicationStatus.APPLIED, "Reverted"), 1L
        );
        assertEquals(ApplicationStatus.APPLIED, unshortlisted.applicationStatus());
        verify(historyRepository, times(2)).save(any(ApplicationStatusHistory.class));
    }

    @Test
    void nonOwningHrCannotUpdateStatus() {
        User ownerHr = User.builder().id(1L).role(Role.HR).build();
        JobPosting job = JobPosting.builder().id(10L).recruiter(ownerHr).build();
        ScreeningResult result = ScreeningResult.builder().id(50L).job(job).build();

        when(screeningResultRepository.findById(50L)).thenReturn(Optional.of(result));

        assertThrows(UnauthorizedActionException.class, () ->
                screeningService.updateApplicationStatus(
                        50L,
                        new ApplicationStatusUpdateRequest(ApplicationStatus.SHORTLISTED, null),
                        999L
                ));
    }

    @Test
    void interviewQuestionsAreCachedAfterFirstGeneration() {
        User hr = User.builder().id(1L).role(Role.HR).build();
        JobPosting job = JobPosting.builder().id(10L).recruiter(hr).title("Java Dev").requiredSkills(List.of("Java")).build();
        ResumeDocument doc = ResumeDocument.builder().id(5L).originalFileName("cv.pdf").storedFileKey("k.pdf").build();
        ScreeningResult result = ScreeningResult.builder().id(50L).job(job).resumeDocument(doc).build();

        when(screeningResultRepository.findById(50L)).thenReturn(Optional.of(result));
        when(fileStorageService.loadBytes("k.pdf")).thenReturn(new byte[]{1, 2, 3});
        when(resumeParser.extractText(any(), any())).thenReturn("Java developer resume text");
        when(aiClient.generateInterviewQuestions(any())).thenReturn(List.of("Q1", "Q2", "Q3", "Q4", "Q5"));
        when(screeningResultRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        List<String> firstCall = screeningService.getOrGenerateInterviewQuestions(50L, 1L);
        List<String> secondCall = screeningService.getOrGenerateInterviewQuestions(50L, 1L);

        assertEquals(5, firstCall.size());
        assertEquals(firstCall, secondCall);
        verify(aiClient, times(1)).generateInterviewQuestions(any());
    }
}
