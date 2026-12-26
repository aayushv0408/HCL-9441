package org.hcl.recruit.service;

import org.hcl.recruit.entity.EmailCategory;
import org.springframework.stereotype.Component;
import org.springframework.web.util.HtmlUtils;

@Component
public class EmailTemplateBuilder {

    public String defaultSubject(EmailCategory category, String jobTitle) {
        String safeTitle = jobTitle != null ? jobTitle : "Open Position";
        return switch (category) {
            case APPLICATION_RECEIVED -> "Application Received — " + safeTitle + " | Reshire";
            case SHORTLISTED -> "Congratulations! You've Been Shortlisted — " + safeTitle;
            case ON_HOLD -> "Application Status Update (On Hold) — " + safeTitle;
            case REJECTED -> "Update Regarding Your Application — " + safeTitle;
            case UNDER_REVIEW -> "Your Application Is Under Review — " + safeTitle;
        };
    }

    public String buildHtml(
            EmailCategory category,
            String applicantName,
            String jobTitle,
            Long applicationId,
            String customMessage
    ) {
        String name = HtmlUtils.htmlEscape(
                applicantName != null && !applicantName.isBlank() ? applicantName : "Candidate"
        );
        String role = HtmlUtils.htmlEscape(
                jobTitle != null && !jobTitle.isBlank() ? jobTitle : "this position"
        );
        String refId = "RES-" + String.format("%04d", applicationId != null ? applicationId : 0L);

        TemplateCopy copy = copyFor(category, role, refId);

        String customBlock = "";
        if (customMessage != null && !customMessage.isBlank()) {
            String escapedNote = HtmlUtils.htmlEscape(customMessage.trim()).replace("\n", "<br/>");
            customBlock = """
                    <div style="margin-top:20px;padding:14px 16px;border-left:3px solid #22d3ee;background:#0f172a;border-radius:8px;">
                      <div style="font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#67e8f9;font-weight:700;margin-bottom:6px;">
                        Message from Recruiting Team
                      </div>
                      <div style="font-size:14px;line-height:1.55;color:#e2e8f0;">%s</div>
                    </div>
                    """.formatted(escapedNote);
        }

        return """
                <!DOCTYPE html>
                <html lang="en">
                <body style="margin:0;padding:24px;background:#06070b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#e4e4e7;">
                  <div style="max-width:580px;margin:0 auto;border:1px solid #1e293b;border-radius:16px;overflow:hidden;background:#0b101b;">
                    <div style="padding:20px 24px;border-bottom:1px solid #1e293b;background:linear-gradient(120deg,#0b1324,#111827);">
                      <div style="font-size:18px;font-weight:700;color:#ffffff;letter-spacing:-0.3px;">
                        Reshire <span style="font-size:11px;color:#22d3ee;font-weight:600;margin-left:6px;letter-spacing:1px;">AI STUDIO</span>
                      </div>
                      <div style="margin-top:10px;display:inline-block;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:0.8px;color:%s;background:%s;border:1px solid %s;">
                        %s
                      </div>
                    </div>
                    <div style="padding:24px;">
                      <p style="margin:0 0 14px 0;font-size:15px;color:#f4f4f5;">Hi %s,</p>
                      <h2 style="margin:0 0 12px 0;font-size:20px;color:#ffffff;line-height:1.3;">%s</h2>
                      <p style="margin:0 0 14px 0;font-size:14px;line-height:1.65;color:#cbd5e1;">%s</p>
                      <div style="margin-top:16px;padding:12px 14px;border-radius:10px;background:#090d16;border:1px solid #1e293b;font-size:12px;color:#94a3b8;">
                        <strong style="color:#e2e8f0;">Role:</strong> %s &nbsp;&bull;&nbsp;
                        <strong style="color:#e2e8f0;">Ref:</strong> %s
                      </div>
                      %s
                      <p style="margin:22px 0 0 0;font-size:13px;color:#94a3b8;line-height:1.5;">
                        Best regards,<br/>
                        <strong style="color:#e2e8f0;">Reshire Hiring Team</strong>
                      </p>
                    </div>
                  </div>
                </body>
                </html>
                """.formatted(
                copy.badgeTextColor,
                copy.badgeBg,
                copy.badgeBorder,
                copy.badgeLabel,
                name,
                copy.heading,
                copy.body,
                role,
                refId,
                customBlock
        );
    }

    private TemplateCopy copyFor(EmailCategory category, String role, String refId) {
        return switch (category) {
            case APPLICATION_RECEIVED -> new TemplateCopy(
                    "APPLICATION RECEIVED",
                    "#67e8f9",
                    "rgba(34,211,238,0.12)",
                    "rgba(34,211,238,0.35)",
                    "We received your application!",
                    "Thank you for applying for <strong>" + role + "</strong>. Your resume has been logged under reference <strong>" + refId + "</strong> and queued in our AI-assisted review pipeline. You can track live status updates anytime in your Reshire Candidate Portal."
            );
            case SHORTLISTED -> new TemplateCopy(
                    "SHORTLISTED",
                    "#6ee7b7",
                    "rgba(16,185,129,0.15)",
                    "rgba(52,211,153,0.4)",
                    "Great news — you've been shortlisted!",
                    "Following our review for <strong>" + role + "</strong>, our recruiting team has shortlisted your profile for the next stage of the hiring process. Our team will reach out shortly with interview scheduling details."
            );
            case ON_HOLD -> new TemplateCopy(
                    "ON HOLD // WAITLIST",
                    "#fcd34d",
                    "rgba(245,158,11,0.15)",
                    "rgba(251,191,36,0.4)",
                    "Update on your application status",
                    "Your application for <strong>" + role + "</strong> is currently marked <strong>On Hold</strong> while our hiring team finalizes initial interview rounds. We appreciate your patience and will notify you as soon as there is a next step."
            );
            case REJECTED -> new TemplateCopy(
                    "APPLICATION DECISION",
                    "#fda4af",
                    "rgba(244,63,94,0.12)",
                    "rgba(251,113,133,0.35)",
                    "Thank you for interviewing interest in " + role,
                    "After careful evaluation of applicants for <strong>" + role + "</strong>, we have decided to move forward with other candidates whose experience more closely aligns with our current requirements. We sincerely appreciate your time and encourage you to apply for future openings."
            );
            case UNDER_REVIEW -> new TemplateCopy(
                    "UNDER REVIEW",
                    "#c4b5fd",
                    "rgba(139,92,246,0.14)",
                    "rgba(167,139,250,0.4)",
                    "Your application is actively under review",
                    "This is a quick update regarding your application for <strong>" + role + "</strong> (" + refId + "). Your profile remains in our active candidate pool and our recruiting team is reviewing evaluations."
            );
        };
    }

    private record TemplateCopy(
            String badgeLabel,
            String badgeTextColor,
            String badgeBg,
            String badgeBorder,
            String heading,
            String body
    ) {
    }
}
