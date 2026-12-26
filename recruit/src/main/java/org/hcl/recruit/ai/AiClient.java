package org.hcl.recruit.ai;

public interface AiClient {
    AiEvaluationResult evaluateResume(AiEvaluationRequest request);
    java.util.List<String> generateInterviewQuestions(AiQuestionsRequest request);
}
