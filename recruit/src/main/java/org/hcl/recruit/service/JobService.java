package org.hcl.recruit.service;

import lombok.RequiredArgsConstructor;
import org.hcl.recruit.dto.request.JobRequest;
import org.hcl.recruit.dto.request.JobStatusUpdateRequest;
import org.hcl.recruit.dto.response.JobResponse;
import org.hcl.recruit.entity.JobPosting;
import org.hcl.recruit.entity.JobStatus;
import org.hcl.recruit.entity.User;
import org.hcl.recruit.exception.ResourceNotFoundException;
import org.hcl.recruit.exception.UnauthorizedActionException;
import org.hcl.recruit.repository.JobRepository;
import org.hcl.recruit.repository.UserRepository;
import org.hcl.recruit.security.CustomUserDetails;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    @Transactional
    public JobResponse createJob(JobRequest request, Long hrUserId) {
        validateSalaryRange(request.salaryMin(), request.salaryMax());

        User recruiter = userRepository.findById(hrUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));

        JobStatus initialStatus = request.jobStatus() != null ? request.jobStatus() : JobStatus.DRAFT;

        JobPosting job = JobPosting.builder()
                .recruiter(recruiter)
                .title(request.title().trim())
                .description(request.description().trim())
                .requiredSkills(cleanSkills(request.requiredSkills()))
                .experienceLevel(trimToNull(request.experienceLevel()))
                .minExperienceMonths(request.minExperienceMonths())
                .location(trimToNull(request.location()))
                .employmentType(trimToNull(request.employmentType()))
                .salaryMin(request.salaryMin())
                .salaryMax(request.salaryMax())
                .salaryCurrency(resolveCurrency(request.salaryCurrency()))
                .maxNoticePeriodDays(request.maxNoticePeriodDays())
                .jobStatus(initialStatus)
                .build();

        return toResponse(jobRepository.save(job));
    }

    @Transactional(readOnly = true)
    public Page<JobResponse> getActiveJobs(String keyword, Pageable pageable) {
        String cleanKeyword = trimToNull(keyword);
        return jobRepository.searchByStatusAndKeyword(JobStatus.ACTIVE, cleanKeyword, pageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<JobResponse> getMyJobs(Long hrUserId, Pageable pageable) {
        return jobRepository.findByRecruiterId(hrUserId, pageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public JobResponse getJobById(Long jobId, CustomUserDetails currentUser) {
        JobPosting job = findJobOrThrow(jobId);
        boolean isOwner = currentUser != null && job.getRecruiter().getId().equals(currentUser.getId());
        if (!job.isActive() && !isOwner) {
            throw new UnauthorizedActionException("This job posting is not publicly available");
        }
        return toResponse(job);
    }

    @Transactional
    public JobResponse updateJob(Long jobId, JobRequest request, Long hrUserId) {
        validateSalaryRange(request.salaryMin(), request.salaryMax());
        JobPosting job = findJobOwnedByHr(jobId, hrUserId);

        job.setTitle(request.title().trim());
        job.setDescription(request.description().trim());
        job.setRequiredSkills(cleanSkills(request.requiredSkills()));
        job.setExperienceLevel(trimToNull(request.experienceLevel()));
        job.setMinExperienceMonths(request.minExperienceMonths());
        job.setLocation(trimToNull(request.location()));
        job.setEmploymentType(trimToNull(request.employmentType()));
        job.setSalaryMin(request.salaryMin());
        job.setSalaryMax(request.salaryMax());
        job.setSalaryCurrency(resolveCurrency(request.salaryCurrency()));
        job.setMaxNoticePeriodDays(request.maxNoticePeriodDays());
        if (request.jobStatus() != null) {
            job.setJobStatus(request.jobStatus());
        }

        return toResponse(jobRepository.save(job));
    }

    @Transactional
    public JobResponse updateJobStatus(Long jobId, JobStatusUpdateRequest request, Long hrUserId) {
        JobPosting job = findJobOwnedByHr(jobId, hrUserId);
        job.setJobStatus(request.jobStatus());
        return toResponse(jobRepository.save(job));
    }

    private JobPosting findJobOrThrow(Long jobId) {
        return jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));
    }

    private JobPosting findJobOwnedByHr(Long jobId, Long hrUserId) {
        JobPosting job = findJobOrThrow(jobId);
        if (!job.getRecruiter().getId().equals(hrUserId)) {
            throw new UnauthorizedActionException("You do not have permission to manage this job posting");
        }
        return job;
    }

    private void validateSalaryRange(BigDecimal min, BigDecimal max) {
        if (min != null && max != null && max.compareTo(min) < 0) {
            throw new IllegalArgumentException("Maximum salary must be greater than or equal to minimum salary");
        }
    }

    private List<String> cleanSkills(List<String> skills) {
        return skills.stream()
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .toList();
    }

    private String resolveCurrency(String currency) {
        String cleaned = trimToNull(currency);
        return cleaned != null ? cleaned.toUpperCase() : "INR";
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private JobResponse toResponse(JobPosting job) {
        return new JobResponse(
                job.getId(),
                job.getRecruiter().getId(),
                job.getRecruiter().getFullName(),
                job.getTitle(),
                job.getDescription(),
                job.getRequiredSkills(),
                job.getExperienceLevel(),
                job.getMinExperienceMonths(),
                job.getLocation(),
                job.getEmploymentType(),
                job.getSalaryMin(),
                job.getSalaryMax(),
                job.getSalaryCurrency(),
                job.getMaxNoticePeriodDays(),
                job.getJobStatus(),
                job.getCreatedAt(),
                job.getUpdatedAt()
        );
    }
}
