package org.hcl.recruit.event;

public record ApplicationSubmittedEvent(
        Long screeningResultId,
        Long jobId,
        String jobTitle,
        String recipientEmail,
        String recipientName
) {
}
