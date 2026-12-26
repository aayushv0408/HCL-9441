package org.hcl.recruit.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hcl.recruit.dto.request.ApplicationStatusUpdateRequest;
import org.hcl.recruit.dto.response.BatchScreeningResponse;
import org.hcl.recruit.dto.response.ScreeningResultResponse;
import org.hcl.recruit.dto.response.StatusHistoryResponse;
import org.hcl.recruit.security.CustomUserDetails;
import org.hcl.recruit.service.ScreeningService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class ScreeningController {

    private final ScreeningService screeningService;

    @PostMapping(value = "/api/screen/single", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<ScreeningResultResponse> screenSingle(
            @RequestParam Long jobId,
            @RequestParam("resume") MultipartFile resume,
            @RequestParam(required = false) String applicantName,
            @RequestParam(required = false) String applicantEmail,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(screeningService.screenSingle(jobId, resume, principal.getId(), applicantName, applicantEmail));
    }

    @PostMapping(value = "/api/screen/batch", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<BatchScreeningResponse> screenBatch(
            @RequestParam Long jobId,
            @RequestParam("resumes") List<MultipartFile> resumes,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(screeningService.screenBatch(jobId, resumes, principal.getId()));
    }

    @PostMapping("/api/jobs/{jobId}/analyze-pending")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<BatchScreeningResponse> analyzePending(
            @PathVariable Long jobId,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(screeningService.analyzePending(jobId, principal.getId()));
    }

    @GetMapping("/api/jobs/{jobId}/candidates")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<Page<ScreeningResultResponse>> getRankedCandidates(
            @PathVariable Long jobId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        Pageable pageable = PageRequest.of(page, Math.min(Math.max(size, 1), 100));
        return ResponseEntity.ok(screeningService.getRankedCandidates(jobId, principal.getId(), pageable));
    }

    @GetMapping("/api/results/{resultId}")
    public ResponseEntity<ScreeningResultResponse> getResultById(
            @PathVariable Long resultId,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(screeningService.getResultById(resultId, principal));
    }

    @GetMapping("/api/results/{resultId}/resume")
    public ResponseEntity<byte[]> downloadResume(
            @PathVariable Long resultId,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        ScreeningService.ResumeDownloadData file = screeningService.loadResumeForDownload(resultId, principal);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(file.contentType()));
        headers.setContentDisposition(ContentDisposition.attachment()
                .filename(file.originalFileName())
                .build());
        return ResponseEntity.ok().headers(headers).body(file.bytes());
    }

    @GetMapping("/api/results/{resultId}/interview-questions")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<List<String>> getInterviewQuestions(
            @PathVariable Long resultId,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(screeningService.getOrGenerateInterviewQuestions(resultId, principal.getId()));
    }

    @PatchMapping("/api/results/{resultId}/status")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<ScreeningResultResponse> updateStatus(
            @PathVariable Long resultId,
            @Valid @RequestBody ApplicationStatusUpdateRequest request,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(screeningService.updateApplicationStatus(resultId, request, principal.getId()));
    }

    @GetMapping("/api/results/{resultId}/history")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<List<StatusHistoryResponse>> getStatusHistory(
            @PathVariable Long resultId,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(screeningService.getStatusHistory(resultId, principal.getId()));
    }
}
