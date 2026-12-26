package org.hcl.recruit.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.hcl.recruit.entity.ApplicationStatus;

public record ApplicationStatusUpdateRequest(
        @NotNull(message = "Application status is required")
        ApplicationStatus applicationStatus,

        @Size(max = 500, message = "Note cannot exceed 500 characters")
        String note
) {
}
