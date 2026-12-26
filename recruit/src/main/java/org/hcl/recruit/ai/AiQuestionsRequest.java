package org.hcl.recruit.ai;

import java.util.List;

public record AiQuestionsRequest(
        String jobTitle,
        List<String> requiredSkills,
        List<String> matchedSkills,
        List<String> missingSkills,
        String resumeText
) {
}
