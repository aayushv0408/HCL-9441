package org.hcl.recruit.dto.response;

import org.hcl.recruit.entity.ApplicationStatus;

import java.time.Instant;

public record StatusHistoryResponse(
        Long id,
        ApplicationStatus oldStatus,
        ApplicationStatus newStatus,
        String changedByName,
        String note,
        Instant changedAt
) {
}
