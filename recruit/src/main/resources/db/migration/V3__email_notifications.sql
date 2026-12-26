CREATE TABLE email_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    screening_result_id BIGINT NOT NULL,
    job_id BIGINT NOT NULL,
    sent_by_user_id BIGINT NULL,
    recipient_email VARCHAR(180) NULL,
    recipient_name VARCHAR(120) NULL,
    category VARCHAR(30) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    custom_message TEXT NULL,
    delivery_status VARCHAR(20) NOT NULL,
    error_message VARCHAR(500) NULL,
    sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_email_result FOREIGN KEY (screening_result_id) REFERENCES screening_results (id),
    CONSTRAINT fk_email_job FOREIGN KEY (job_id) REFERENCES job_postings (id),
    CONSTRAINT fk_email_sender FOREIGN KEY (sent_by_user_id) REFERENCES users (id),
    INDEX idx_email_job_sent (job_id, sent_at),
    INDEX idx_email_result_sent (screening_result_id, sent_at)
);
