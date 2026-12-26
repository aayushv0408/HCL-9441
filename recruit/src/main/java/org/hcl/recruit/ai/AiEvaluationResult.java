package org.hcl.recruit.ai;

import java.math.BigDecimal;
import java.util.List;

public record AiEvaluationResult(
        BigDecimal matchScore,
        List<String> matchedSkills,
        List<String> missingSkills,
        String explanation,
        List<String> improvementTips,
        String applicantName,
        String applicantEmail
) {
}
