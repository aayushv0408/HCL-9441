package org.hcl.recruit.ai;

import java.util.List;

public record AiEvaluationRequest(
        String jobTitle,
        String jobDescription,
        List<String> requiredSkills,
        String experienceLevel,
        Integer minExperienceMonths,
        String resumeText
) {
}
