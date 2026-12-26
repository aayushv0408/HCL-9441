package org.hcl.recruit.controller;

import lombok.RequiredArgsConstructor;
import org.hcl.recruit.dto.response.ScreeningResultResponse;
import org.hcl.recruit.security.CustomUserDetails;
import org.hcl.recruit.service.ApplicationService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    @PostMapping(value = "/api/jobs/{jobId}/apply", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ScreeningResultResponse> applyToJob(
            @PathVariable Long jobId,
            @RequestParam("resume") MultipartFile resume,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(applicationService.applyToJob(jobId, resume, principal.getId()));
    }

    @GetMapping("/api/applications/my")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<Page<ScreeningResultResponse>> myApplications(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        Pageable pageable = PageRequest.of(page, Math.min(Math.max(size, 1), 50));
        return ResponseEntity.ok(applicationService.getMyApplications(principal.getId(), pageable));
    }
}
