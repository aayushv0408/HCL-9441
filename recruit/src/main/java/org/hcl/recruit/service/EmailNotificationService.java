package org.hcl.recruit.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.hcl.recruit.dto.request.BulkEmailRequest;
import org.hcl.recruit.dto.request.EmailTargetCategory;
import org.hcl.recruit.dto.request.SingleEmailRequest;
import org.hcl.recruit.dto.response.BulkEmailResponse;
import org.hcl.recruit.dto.response.EmailLogResponse;
import org.hcl.recruit.entity.*;
import org.hcl.recruit.event.ApplicationSubmittedEvent;
import org.hcl.recruit.exception.ResourceNotFoundException;
import org.hcl.recruit.exception.UnauthorizedActionException;
import org.hcl.recruit.repository.EmailLogRepository;
import org.hcl.recruit.repository.JobRepository;
import org.hcl.recruit.repository.ScreeningResultRepository;
import org.hcl.recruit.repository.UserRepository;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailNotificationService {

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final EmailLogRepository emailLogRepository;
    private final JobRepository jobRepository;
    private final ScreeningResultRepository screeningResultRepository;
    private final UserRepository userRepository;
    private final EmailTemplateBuilder templateBuilder;

    @Value("${app.mail.enabled:false}")
    private boolean mailEnabled;

    @Value("${app.mail.from:no-reply@reshire.local}")
    private String mailFrom;

    @Value("${app.mail.reply-to:}")
    private String mailReplyTo;

    @Value("${spring.mail.username:}")
    private String smtpUsername;

    @Value("${spring.mail.password:}")
    private String smtpPassword;

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void onApplicationSubmitted(ApplicationSubmittedEvent event) {
        try {
            ScreeningResult result = screeningResultRepository.findById(event.screeningResultId()).orElse(null);
            JobPosting job = jobRepository.findById(event.jobId()).orElse(null);
            if (result == null || job == null) {
                return;
            }
            dispatchAndLog(
                    result,
                    job,
                    null,
                    event.recipientEmail(),
                    event.recipientName(),
                    EmailCategory.APPLICATION_RECEIVED,
                    null,
                    null
            );
        } catch (RuntimeException ex) {
            log.warn("Async confirmation email failed for screeningResultId={}: {}",
                    event.screeningResultId(), ex.getMessage());
        }
    }

    @Transactional
    public BulkEmailResponse notifyJobApplicants(Long jobId, BulkEmailRequest request, Long hrUserId) {
        JobPosting job = findJobOwnedByHr(jobId, hrUserId);
        User hrUser = userRepository.findById(hrUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));

        List<ScreeningResult> targets = resolveTargets(jobId, request.targetCategory());

        int sent = 0;
        int simulated = 0;
        int skipped = 0;
        int failed = 0;
        List<EmailLogResponse> outcomes = new ArrayList<>();

        for (ScreeningResult target : targets) {
            EmailCategory category = mapStatusToCategory(target.getApplicationStatus());
            EmailLog saved = dispatchAndLog(
                    target,
                    job,
                    hrUser,
                    target.getApplicantEmail(),
                    target.getApplicantName(),
                    category,
                    request.subject(),
                    request.customMessage()
            );

            switch (saved.getDeliveryStatus()) {
                case SENT -> sent++;
                case SIMULATED -> simulated++;
                case SKIPPED -> skipped++;
                case FAILED -> failed++;
            }
            outcomes.add(toResponse(saved));
        }

        return new BulkEmailResponse(
                jobId,
                request.targetCategory(),
                targets.size(),
                sent,
                simulated,
                skipped,
                failed,
                outcomes
        );
    }

    @Transactional
    public EmailLogResponse notifySingleCandidate(Long resultId, SingleEmailRequest request, Long hrUserId) {
        ScreeningResult result = screeningResultRepository.findById(resultId)
                .orElseThrow(() -> new ResourceNotFoundException("Screening result not found with id: " + resultId));
        JobPosting job = result.getJob();
        if (!job.getRecruiter().getId().equals(hrUserId)) {
            throw new UnauthorizedActionException("You do not have permission to notify this applicant");
        }
        User hrUser = userRepository.findById(hrUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));

        EmailCategory category = mapStatusToCategory(result.getApplicationStatus());
        EmailLog saved = dispatchAndLog(
                result,
                job,
                hrUser,
                result.getApplicantEmail(),
                result.getApplicantName(),
                category,
                request != null ? request.subject() : null,
                request != null ? request.customMessage() : null
        );
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<EmailLogResponse> getJobEmailLogs(Long jobId, Long hrUserId) {
        findJobOwnedByHr(jobId, hrUserId);
        return emailLogRepository.findByJobIdOrderBySentAtDesc(jobId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EmailLogResponse> getResultEmailLogs(Long resultId, Long hrUserId) {
        ScreeningResult result = screeningResultRepository.findById(resultId)
                .orElseThrow(() -> new ResourceNotFoundException("Screening result not found with id: " + resultId));
        if (!result.getJob().getRecruiter().getId().equals(hrUserId)) {
            throw new UnauthorizedActionException("You do not have permission to view email logs for this applicant");
        }
        return emailLogRepository.findByScreeningResultIdOrderBySentAtDesc(resultId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private List<ScreeningResult> resolveTargets(Long jobId, EmailTargetCategory targetCategory) {
        if (targetCategory == EmailTargetCategory.ALL) {
            return screeningResultRepository.findByJobIdOrderByMatchScoreDescScreenedAtDesc(jobId);
        }
        ApplicationStatus status = ApplicationStatus.valueOf(targetCategory.name());
        return screeningResultRepository.findByJobIdAndApplicationStatusOrderByMatchScoreDescScreenedAtDesc(
                jobId,
                status
        );
    }

    private EmailLog dispatchAndLog(
            ScreeningResult result,
            JobPosting job,
            User sentBy,
            String recipientEmail,
            String recipientName,
            EmailCategory category,
            String subjectOverride,
            String customMessage
    ) {
        String subject = (subjectOverride != null && !subjectOverride.isBlank())
                ? truncate(subjectOverride.trim(), 255)
                : truncate(templateBuilder.defaultSubject(category, job.getTitle()), 255);

        String trimmedEmail = trimToNull(recipientEmail);
        String trimmedCustomMsg = trimToNull(customMessage);

        EmailDeliveryStatus deliveryStatus;
        String errorMessage = null;

        if (trimmedEmail == null) {
            deliveryStatus = EmailDeliveryStatus.SKIPPED;
            errorMessage = "No email address on file for this applicant";
        } else if (!isSmtpConfigured()) {
            deliveryStatus = EmailDeliveryStatus.SIMULATED;
            log.info("[MAIL SIMULATED] to={} category={} subject='{}'", trimmedEmail, category, subject);
        } else {
            try {
                JavaMailSender sender = mailSenderProvider.getIfAvailable();
                if (sender == null) {
                    deliveryStatus = EmailDeliveryStatus.SIMULATED;
                    log.info("[MAIL SIMULATED - no JavaMailSender bean] to={} category={} subject='{}'",
                            trimmedEmail, category, subject);
                } else {
                    String html = templateBuilder.buildHtml(
                            category,
                            recipientName,
                            job.getTitle(),
                            result.getId(),
                            trimmedCustomMsg
                    );
                    MimeMessage mimeMessage = sender.createMimeMessage();
                    MimeMessageHelper helper = new MimeMessageHelper(
                            mimeMessage,
                            true,
                            StandardCharsets.UTF_8.name()
                    );
                    String effectiveFrom = (mailFrom != null && !mailFrom.isBlank()) ? mailFrom.trim() : smtpUsername.trim();
                    helper.setFrom(effectiveFrom);
                    if (mailReplyTo != null && !mailReplyTo.isBlank()) {
                        helper.setReplyTo(mailReplyTo.trim());
                    }
                    helper.setTo(trimmedEmail);
                    helper.setSubject(subject);
                    helper.setText(html, true);
                    sender.send(mimeMessage);
                    deliveryStatus = EmailDeliveryStatus.SENT;
                    log.info("[MAIL SENT] to={} category={} subject='{}'", trimmedEmail, category, subject);
                }
            } catch (MailException | MessagingException ex) {
                deliveryStatus = EmailDeliveryStatus.FAILED;
                errorMessage = truncate(ex.getMessage(), 500);
                log.warn("[MAIL FAILED] to={} category={} err={}", trimmedEmail, category, errorMessage);
            }
        }

        EmailLog logEntry = EmailLog.builder()
                .screeningResult(result)
                .job(job)
                .sentBy(sentBy)
                .recipientEmail(trimmedEmail)
                .recipientName(trimToNull(recipientName))
                .category(category)
                .subject(subject)
                .customMessage(trimmedCustomMsg)
                .deliveryStatus(deliveryStatus)
                .errorMessage(errorMessage)
                .build();

        return emailLogRepository.save(logEntry);
    }

    private boolean isSmtpConfigured() {
        return mailEnabled
                && smtpUsername != null && !smtpUsername.isBlank()
                && smtpPassword != null && !smtpPassword.isBlank();
    }

    private EmailCategory mapStatusToCategory(ApplicationStatus status) {
        return switch (status) {
            case SHORTLISTED -> EmailCategory.SHORTLISTED;
            case ON_HOLD -> EmailCategory.ON_HOLD;
            case REJECTED -> EmailCategory.REJECTED;
            case APPLIED -> EmailCategory.UNDER_REVIEW;
        };
    }

    private JobPosting findJobOwnedByHr(Long jobId, Long hrUserId) {
        JobPosting job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));
        if (!job.getRecruiter().getId().equals(hrUserId)) {
            throw new UnauthorizedActionException("You do not have permission to manage notifications for this job");
        }
        return job;
    }

    private EmailLogResponse toResponse(EmailLog entry) {
        return new EmailLogResponse(
                entry.getId(),
                entry.getScreeningResult().getId(),
                entry.getJob().getId(),
                entry.getRecipientName(),
                entry.getRecipientEmail(),
                entry.getCategory(),
                entry.getSubject(),
                entry.getCustomMessage(),
                entry.getDeliveryStatus(),
                entry.getErrorMessage(),
                entry.getSentBy() != null ? entry.getSentBy().getFullName() : "System (Auto)",
                entry.getSentAt()
        );
    }

    private static String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private static String truncate(String value, int maxLen) {
        if (value == null) return null;
        return value.length() <= maxLen ? value : value.substring(0, maxLen);
    }
}
