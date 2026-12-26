package org.hcl.recruit.dto.request;

import jakarta.validation.constraints.Size;

public record SingleEmailRequest(
        @Size(max = 200, message = "Subject cannot exceed 200 characters")
        String subject,

        @Size(max = 2000, message = "Custom message cannot exceed 2000 characters")
        String customMessage
) {
}
