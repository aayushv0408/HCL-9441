package org.hcl.recruit.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record BulkEmailRequest(
        @NotNull(message = "Target category is required")
        EmailTargetCategory targetCategory,

        @Size(max = 200, message = "Subject cannot exceed 200 characters")
        String subject,

        @Size(max = 2000, message = "Custom message cannot exceed 2000 characters")
        String customMessage
) {
}
