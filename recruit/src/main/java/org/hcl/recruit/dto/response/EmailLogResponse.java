package org.hcl.recruit.dto.response;

import org.hcl.recruit.entity.EmailCategory;
import org.hcl.recruit.entity.EmailDeliveryStatus;

import java.time.Instant;

public record EmailLogResponse(
        Long id,
        Long screeningResultId,
        Long jobId,
        String recipientName,
        String recipientEmail,
        EmailCategory category,
        String subject,
        String customMessage,
        EmailDeliveryStatus deliveryStatus,
        String errorMessage,
        String sentByName,
        Instant sentAt
) {
}
