package org.hcl.recruit.dto.request;

import jakarta.validation.constraints.NotNull;
import org.hcl.recruit.entity.JobStatus;

public record JobStatusUpdateRequest(
        @NotNull(message = "Job status is required")
        JobStatus jobStatus
) {
}
