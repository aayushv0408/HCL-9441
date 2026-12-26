package org.hcl.recruit.ai;

import lombok.extern.slf4j.Slf4j;
import org.hcl.recruit.exception.AiEvaluationException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Slf4j
@Service
public class GeminiClient implements AiClient {

    private static final List<String> FALLBACK_MODELS = List.of(
            "gemini-3.8-flash",
            "gemini-3.5-flash",
            "gemini-3.1-flash-lite"
    );

    private final RestClient restClient;
    private final String apiKey;
    private final String model;
    private final PromptBuilder promptBuilder;
    private final AiResponseParser responseParser;

    public GeminiClient(
            @Value("${app.gemini.base-url}") String baseUrl,
            @Value("${app.gemini.model}") String model,
            @Value("${app.gemini.api-key}") String apiKey,
            PromptBuilder promptBuilder,
            AiResponseParser responseParser
    ) {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(10));
        requestFactory.setReadTimeout(Duration.ofSeconds(45));

        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(requestFactory)
                .build();
        this.apiKey = apiKey;
        this.model = model;
        this.promptBuilder = promptBuilder;
        this.responseParser = responseParser;
    }

    @Override
    public AiEvaluationResult evaluateResume(AiEvaluationRequest request) {
        String prompt = promptBuilder.buildScreeningPrompt(request);
        String rawResponse = callGemini(prompt, buildScreeningSchema());
        return responseParser.parseEvaluationResponse(rawResponse);
    }

    @Override
    public List<String> generateInterviewQuestions(AiQuestionsRequest request) {
        String prompt = promptBuilder.buildInterviewQuestionsPrompt(request);
        String rawResponse = callGemini(prompt, buildQuestionsSchema());
        return responseParser.parseInterviewQuestionsResponse(rawResponse);
    }

    private String callGemini(String prompt, Map<String, Object> responseSchema) {
        if (apiKey == null || apiKey.isBlank()
                || "placeholder-for-now".equalsIgnoreCase(apiKey.trim())
                || "test-key".equalsIgnoreCase(apiKey.trim())) {
            throw new AiEvaluationException("GEMINI_API_KEY is not configured in environment variables");
        }

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", prompt)))
                ),
                "generationConfig", Map.of(
                        "temperature", 0.2,
                        "responseMimeType", "application/json",
                        "responseSchema", responseSchema
                )
        );

        List<String> candidateModels = buildCandidateModels();
        AiEvaluationException lastError = null;

        for (String targetModel : candidateModels) {
            for (int attempt = 1; attempt <= 3; attempt++) {
                try {
                    return restClient.post()
                            .uri("/models/{model}:generateContent", targetModel)
                            .header("x-goog-api-key", apiKey)
                            .contentType(MediaType.APPLICATION_JSON)
                            .body(requestBody)
                            .retrieve()
                            .body(String.class);
                } catch (RestClientResponseException ex) {
                    int code = ex.getStatusCode().value();
                    String body = ex.getResponseBodyAsString();
                    String detail = (body != null && !body.isBlank())
                            ? body.replaceAll("\\s+", " ").trim()
                            : ex.getStatusText();
                    if (detail.length() > 300) {
                        detail = detail.substring(0, 300) + "...";
                    }

                    AiEvaluationException currentError =
                            new AiEvaluationException("Gemini API error (" + code + "): " + detail);

                    if (code == 400 || code == 401 || code == 403) {
                        throw currentError;
                    }

                    if (code == 404) {
                        if (lastError == null) {
                            lastError = currentError;
                        }
                        log.warn("Gemini model '{}' unavailable (404); trying fallback model", targetModel);
                        break;
                    }

                    lastError = currentError;
                    boolean transientCode = (code == 429 || code == 500 || code == 502 || code == 503 || code == 504);
                    if (transientCode && attempt < 3) {
                        log.warn("Gemini model '{}' returned {} (attempt {}); retrying shortly", targetModel, code, attempt);
                        pauseBriefly(attempt * 1500L);
                        continue;
                    }

                    log.warn("Gemini model '{}' failed with {}; trying next fallback if available", targetModel, code);
                    break;
                } catch (RestClientException ex) {
                    lastError = new AiEvaluationException("Failed to reach Gemini API: " + ex.getMessage());
                    if (attempt < 3) {
                        pauseBriefly(attempt * 1000L);
                        continue;
                    }
                    break;
                }
            }
        }

        throw lastError != null
                ? lastError
                : new AiEvaluationException("Gemini API call failed across all configured models");
    }

    private List<String> buildCandidateModels() {
        Set<String> ordered = new LinkedHashSet<>();
        if (model != null && !model.isBlank()) {
            ordered.add(model.trim());
        }
        ordered.addAll(FALLBACK_MODELS);
        return new ArrayList<>(ordered);
    }

    private void pauseBriefly(long millis) {
        try {
            Thread.sleep(millis);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
        }
    }

    private Map<String, Object> buildScreeningSchema() {
        return Map.of(
                "type", "OBJECT",
                "properties", Map.of(
                        "matchScore", Map.of("type", "NUMBER"),
                        "matchedSkills", Map.of("type", "ARRAY", "items", Map.of("type", "STRING")),
                        "missingSkills", Map.of("type", "ARRAY", "items", Map.of("type", "STRING")),
                        "explanation", Map.of("type", "STRING"),
                        "improvementTips", Map.of("type", "ARRAY", "items", Map.of("type", "STRING")),
                        "applicantName", Map.of("type", "STRING", "nullable", true),
                        "applicantEmail", Map.of("type", "STRING", "nullable", true)
                ),
                "required", List.of("matchScore", "matchedSkills", "missingSkills", "explanation", "improvementTips")
        );
    }

    private Map<String, Object> buildQuestionsSchema() {
        return Map.of(
                "type", "OBJECT",
                "properties", Map.of(
                        "questions", Map.of("type", "ARRAY", "items", Map.of("type", "STRING"))
                ),
                "required", List.of("questions")
        );
    }
}
