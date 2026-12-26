package org.hcl.recruit.dto.response;

import org.hcl.recruit.entity.ApplicationStatus;
import org.hcl.recruit.entity.ScreeningStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record ScreeningResultResponse(
        Long id,
        Long jobId,
        String jobTitle,
        Long candidateUserId,
        String applicantName,
        String applicantEmail,
        String originalFileName,
        BigDecimal matchScore,
        List<String> matchedSkills,
        List<String> missingSkills,
        String explanation,
        List<String> improvementTips,
        List<String> interviewQuestions,
        ApplicationStatus applicationStatus,
        ScreeningStatus screeningStatus,
        String errorMessage,
        Instant screenedAt,
        Instant createdAt
) {
}
