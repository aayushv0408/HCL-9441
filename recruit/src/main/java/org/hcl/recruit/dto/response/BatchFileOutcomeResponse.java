package org.hcl.recruit.dto.response;

import org.hcl.recruit.entity.ScreeningStatus;

import java.math.BigDecimal;

public record BatchFileOutcomeResponse(
        String fileName,
        boolean success,
        Long resultId,
        ScreeningStatus screeningStatus,
        BigDecimal matchScore,
        String error
) {
}
