package org.hcl.recruit.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hcl.recruit.dto.request.BulkEmailRequest;
import org.hcl.recruit.dto.request.SingleEmailRequest;
import org.hcl.recruit.dto.response.BulkEmailResponse;
import org.hcl.recruit.dto.response.EmailLogResponse;
import org.hcl.recruit.security.CustomUserDetails;
import org.hcl.recruit.service.EmailNotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class EmailNotificationController {

    private final EmailNotificationService emailNotificationService;

    @PostMapping("/api/jobs/{jobId}/notify")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<BulkEmailResponse> notifyJobApplicants(
            @PathVariable Long jobId,
            @Valid @RequestBody BulkEmailRequest request,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(
                emailNotificationService.notifyJobApplicants(jobId, request, principal.getId())
        );
    }

    @PostMapping("/api/results/{resultId}/notify")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<EmailLogResponse> notifySingleCandidate(
            @PathVariable Long resultId,
            @Valid @RequestBody(required = false) SingleEmailRequest request,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(
                emailNotificationService.notifySingleCandidate(resultId, request, principal.getId())
        );
    }

    @GetMapping("/api/jobs/{jobId}/email-logs")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<List<EmailLogResponse>> getJobEmailLogs(
            @PathVariable Long jobId,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(emailNotificationService.getJobEmailLogs(jobId, principal.getId()));
    }

    @GetMapping("/api/results/{resultId}/email-logs")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<List<EmailLogResponse>> getResultEmailLogs(
            @PathVariable Long resultId,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(emailNotificationService.getResultEmailLogs(resultId, principal.getId()));
    }
}
