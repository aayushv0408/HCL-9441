package org.hcl.recruit.dto.response;

import org.hcl.recruit.dto.request.EmailTargetCategory;

import java.util.List;

public record BulkEmailResponse(
        Long jobId,
        EmailTargetCategory targetCategory,
        int totalMatched,
        int sent,
        int simulated,
        int skipped,
        int failed,
        List<EmailLogResponse> outcomes
) {
}
