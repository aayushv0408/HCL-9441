package org.hcl.recruit.dto.request;

import jakarta.validation.constraints.*;
import org.hcl.recruit.entity.JobStatus;

import java.math.BigDecimal;
import java.util.List;

public record JobRequest(
        @NotBlank(message = "Job title is required")
        @Size(max = 180)
        String title,

        @NotBlank(message = "Job description is required")
        String description,

        @NotEmpty(message = "At least one required skill must be provided")
        List<@NotBlank(message = "Skill cannot be blank") String> requiredSkills,

        @Size(max = 30)
        String experienceLevel,

        @Min(value = 0, message = "Minimum experience months cannot be negative")
        Integer minExperienceMonths,

        @Size(max = 120)
        String location,

        @Size(max = 30)
        String employmentType,

        @DecimalMin(value = "0.00", message = "Minimum salary cannot be negative")
        BigDecimal salaryMin,

        @DecimalMin(value = "0.00", message = "Maximum salary cannot be negative")
        BigDecimal salaryMax,

        @Size(max = 10)
        String salaryCurrency,

        @Min(value = 0, message = "Notice period cannot be negative")
        @Max(value = 365, message = "Notice period cannot exceed 365 days")
        Integer maxNoticePeriodDays,

        JobStatus jobStatus
) {
}
