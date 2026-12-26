package org.hcl.recruit.ai;

import org.hcl.recruit.exception.AiEvaluationException;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class AiResponseParserTest {

    private final JsonMapper jsonMapper = JsonMapper.builder().build();
    private final AiResponseParser parser = new AiResponseParser(jsonMapper);

    @Test
    void parseValidEvaluationResponseReturnsNormalizedResult() throws Exception {
        String innerJson = """
                {
                  "matchScore": 82.5,
                  "matchedSkills": ["Java", "Spring Boot"],
                  "missingSkills": ["Docker"],
                  "explanation": "Strong Java and Spring Boot background; lacks container experience.",
                  "improvementTips": ["Add a Dockerized project to your resume"],
                  "applicantName": "Aayush Sharma",
                  "applicantEmail": "aayush@example.com"
                }
                """;

        AiEvaluationResult result = parser.parseEvaluationResponse(wrapGeminiResponse(innerJson));

        assertEquals(new BigDecimal("82.50"), result.matchScore());
        assertEquals(List.of("Java", "Spring Boot"), result.matchedSkills());
        assertEquals(List.of("Docker"), result.missingSkills());
        assertEquals("Aayush Sharma", result.applicantName());
        assertEquals("aayush@example.com", result.applicantEmail());
    }

    @Test
    void parseStripsMarkdownCodeFences() throws Exception {
        String fencedJson = """
                ```json
                {
                  "matchScore": 70,
                  "matchedSkills": ["Java"],
                  "missingSkills": ["MySQL"],
                  "explanation": "Has Java fundamentals.",
                  "improvementTips": []
                }
                ```
                """;

        AiEvaluationResult result = parser.parseEvaluationResponse(wrapGeminiResponse(fencedJson));
        assertEquals(new BigDecimal("70.00"), result.matchScore());
    }

    @Test
    void parseRejectsOutOfRangeScore() throws Exception {
        String badScoreJson = """
                {
                  "matchScore": 120,
                  "matchedSkills": ["Java"],
                  "missingSkills": [],
                  "explanation": "Invalid score test."
                }
                """;

        assertThrows(AiEvaluationException.class,
                () -> parser.parseEvaluationResponse(wrapGeminiResponse(badScoreJson)));
    }

    @Test
    void parseRejectsMalformedJsonOrMissingFields() throws Exception {
        assertThrows(AiEvaluationException.class,
                () -> parser.parseEvaluationResponse(wrapGeminiResponse("{not-valid-json")));

        String missingExplanation = """
                {
                  "matchScore": 65,
                  "matchedSkills": ["Java"],
                  "missingSkills": ["Docker"]
                }
                """;
        assertThrows(AiEvaluationException.class,
                () -> parser.parseEvaluationResponse(wrapGeminiResponse(missingExplanation)));
    }

    @Test
    void parseValidInterviewQuestionsResponse() throws Exception {
        String questionsJson = """
                {
                  "questions": [
                    "Explain how Spring Security validates JWT tokens.",
                    "How did you handle exceptions in your REST API?",
                    "How would you containerize your Spring Boot app with Docker?",
                    "Describe a challenging database query you optimized.",
                    "How do you handle partial failures in batch uploads?"
                  ]
                }
                """;

        List<String> questions = parser.parseInterviewQuestionsResponse(wrapGeminiResponse(questionsJson));
        assertEquals(5, questions.size());
    }

    private String wrapGeminiResponse(String modelText) throws Exception {
        Map<String, Object> body = Map.of(
                "candidates", List.of(
                        Map.of("content", Map.of(
                                "parts", List.of(Map.of("text", modelText))
                        ))
                )
        );
        return jsonMapper.writeValueAsString(body);
    }
}
