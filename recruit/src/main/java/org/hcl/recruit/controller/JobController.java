package org.hcl.recruit.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hcl.recruit.dto.request.JobRequest;
import org.hcl.recruit.dto.request.JobStatusUpdateRequest;
import org.hcl.recruit.dto.response.JobResponse;
import org.hcl.recruit.security.CustomUserDetails;
import org.hcl.recruit.service.JobService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobService jobService;

    @PostMapping
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<JobResponse> createJob(
            @Valid @RequestBody JobRequest request,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(jobService.createJob(request, principal.getId()));
    }

    @GetMapping
    public ResponseEntity<Page<JobResponse>> listActiveJobs(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, Math.min(Math.max(size, 1), 50),
                Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(jobService.getActiveJobs(keyword, pageable));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<Page<JobResponse>> listMyJobs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        Pageable pageable = PageRequest.of(page, Math.min(Math.max(size, 1), 50),
                Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(jobService.getMyJobs(principal.getId(), pageable));
    }

    @GetMapping("/{jobId}")
    public ResponseEntity<JobResponse> getJobById(
            @PathVariable Long jobId,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(jobService.getJobById(jobId, principal));
    }

    @PutMapping("/{jobId}")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<JobResponse> updateJob(
            @PathVariable Long jobId,
            @Valid @RequestBody JobRequest request,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(jobService.updateJob(jobId, request, principal.getId()));
    }

    @PatchMapping("/{jobId}/status")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<JobResponse> updateJobStatus(
            @PathVariable Long jobId,
            @Valid @RequestBody JobStatusUpdateRequest request,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(jobService.updateJobStatus(jobId, request, principal.getId()));
    }
}
