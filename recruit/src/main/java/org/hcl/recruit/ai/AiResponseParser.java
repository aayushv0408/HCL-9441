package org.hcl.recruit.ai;

import lombok.RequiredArgsConstructor;
import org.hcl.recruit.exception.AiEvaluationException;
import org.springframework.stereotype.Component;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
public class AiResponseParser {

    private final JsonMapper jsonMapper;

    public AiEvaluationResult parseEvaluationResponse(String rawApiResponse) {
        JsonNode payload = parseModelPayload(rawApiResponse);

        JsonNode scoreNode = payload.get("matchScore");
        if (scoreNode == null || !scoreNode.isNumber()) {
            throw new AiEvaluationException("AI response missing numeric matchScore");
        }

        BigDecimal matchScore = scoreNode.decimalValue().setScale(2, RoundingMode.HALF_UP);
        if (matchScore.compareTo(BigDecimal.ZERO) < 0 || matchScore.compareTo(BigDecimal.valueOf(100)) > 0) {
            throw new AiEvaluationException("AI matchScore out of valid range (0-100): " + matchScore);
        }

        List<String> matchedSkills = extractRequiredStringList(payload, "matchedSkills");
        List<String> missingSkills = extractRequiredStringList(payload, "missingSkills");

        String explanation = extractOptionalText(payload, "explanation");
        if (explanation == null) {
            throw new AiEvaluationException("AI response missing explanation");
        }

        List<String> improvementTips = extractOptionalStringList(payload, "improvementTips");
        String applicantName = extractOptionalText(payload, "applicantName");
        String applicantEmail = extractOptionalText(payload, "applicantEmail");

        return new AiEvaluationResult(
                matchScore,
                matchedSkills,
                missingSkills,
                explanation,
                improvementTips,
                applicantName,
                applicantEmail
        );
    }

    public List<String> parseInterviewQuestionsResponse(String rawApiResponse) {
        JsonNode payload = parseModelPayload(rawApiResponse);
        List<String> questions = extractRequiredStringList(payload, "questions");
        if (questions.isEmpty()) {
            throw new AiEvaluationException("AI returned an empty interview questions list");
        }
        return questions;
    }

    private JsonNode parseModelPayload(String rawApiResponse) {
        if (rawApiResponse == null || rawApiResponse.isBlank()) {
            throw new AiEvaluationException("Empty response from Gemini API");
        }

        try {
            JsonNode root = jsonMapper.readTree(rawApiResponse);
            JsonNode candidates = root.path("candidates");
            if (!candidates.isArray() || candidates.isEmpty()) {
                throw new AiEvaluationException("Gemini response contained no candidates");
            }

            JsonNode parts = candidates.get(0).path("content").path("parts");
            if (!parts.isArray() || parts.isEmpty()) {
                throw new AiEvaluationException("Gemini response contained no content parts");
            }

            String modelText = parts.get(0).path("text").asString("");
            String cleanedJson = stripMarkdownFences(modelText);
            if (cleanedJson.isBlank()) {
                throw new AiEvaluationException("Gemini returned blank JSON payload");
            }

            return jsonMapper.readTree(cleanedJson);
        } catch (JacksonException ex) {
            throw new AiEvaluationException("Malformed JSON returned by Gemini: " + ex.getOriginalMessage());
        }
    }

    private List<String> extractRequiredStringList(JsonNode parent, String fieldName) {
        JsonNode node = parent.get(fieldName);
        if (node == null || !node.isArray()) {
            throw new AiEvaluationException("AI response missing array field: " + fieldName);
        }
        return toCleanedStringList(node);
    }

    private List<String> extractOptionalStringList(JsonNode parent, String fieldName) {
        JsonNode node = parent.get(fieldName);
        if (node == null || node.isNull()) {
            return List.of();
        }
        if (!node.isArray()) {
            throw new AiEvaluationException("AI field must be an array: " + fieldName);
        }
        return toCleanedStringList(node);
    }

    private List<String> toCleanedStringList(JsonNode arrayNode) {
        List<String> result = new ArrayList<>();
        for (JsonNode item : arrayNode) {
            if (item != null && !item.isNull()) {
                String value = item.asString("").trim();
                if (!value.isEmpty()) {
                    result.add(value);
                }
            }
        }
        return result;
    }

    private String extractOptionalText(JsonNode parent, String fieldName) {
        JsonNode node = parent.get(fieldName);
        if (node == null || node.isNull()) {
            return null;
        }
        String text = node.asString("").trim();
        return text.isEmpty() ? null : text;
    }

    private String stripMarkdownFences(String text) {
        String trimmed = text.trim();
        if (trimmed.startsWith("```")) {
            trimmed = trimmed.replaceFirst("^```(?:json)?\\s*", "");
            trimmed = trimmed.replaceFirst("\\s*```$", "");
        }
        return trimmed.trim();
    }
}
