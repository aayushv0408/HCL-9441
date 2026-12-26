package org.hcl.recruit.dto.response;

import java.util.List;

public record BatchScreeningResponse(
        Long jobId,
        int totalFiles,
        int succeeded,
        int failed,
        List<BatchFileOutcomeResponse> outcomes
) {
}
