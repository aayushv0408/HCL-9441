package org.hcl.recruit.dto.response;

import org.hcl.recruit.entity.JobStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record JobResponse(
        Long id,
        Long recruiterId,
        String recruiterName,
        String title,
        String description,
        List<String> requiredSkills,
        String experienceLevel,
        Integer minExperienceMonths,
        String location,
        String employmentType,
        BigDecimal salaryMin,
        BigDecimal salaryMax,
        String salaryCurrency,
        Integer maxNoticePeriodDays,
        JobStatus jobStatus,
        Instant createdAt,
        Instant updatedAt
) {
}
