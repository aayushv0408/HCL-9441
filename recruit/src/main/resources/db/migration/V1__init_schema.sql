CREATE TABLE users (
                       id BIGINT AUTO_INCREMENT PRIMARY KEY,
                       full_name VARCHAR(120) NOT NULL,
                       email VARCHAR(180) NOT NULL,
                       password_hash VARCHAR(255) NOT NULL,
                       role VARCHAR(20) NOT NULL,
                       phone VARCHAR(25) NULL,
                       account_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
                       created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                       updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                       CONSTRAINT uq_users_email UNIQUE (email)
);

CREATE TABLE job_postings (
                              id BIGINT AUTO_INCREMENT PRIMARY KEY,
                              recruiter_id BIGINT NOT NULL,
                              title VARCHAR(180) NOT NULL,
                              description TEXT NOT NULL,
                              required_skills JSON NOT NULL,
                              experience_level VARCHAR(30) NULL,
                              min_experience_months INT NULL,
                              location VARCHAR(120) NULL,
                              employment_type VARCHAR(30) NULL,
                              job_status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
                              created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                              updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                              CONSTRAINT fk_job_recruiter FOREIGN KEY (recruiter_id) REFERENCES users (id),
                              INDEX idx_jobs_status_created (job_status, created_at)
);

CREATE TABLE resume_documents (
                                  id BIGINT AUTO_INCREMENT PRIMARY KEY,
                                  candidate_id BIGINT NULL,
                                  original_file_name VARCHAR(255) NOT NULL,
                                  stored_file_key VARCHAR(500) NOT NULL,
                                  content_type VARCHAR(100) NOT NULL,
                                  file_size_bytes BIGINT NOT NULL,
                                  sha256_hash CHAR(64) NULL,
                                  uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                  CONSTRAINT uq_resume_storage_key UNIQUE (stored_file_key),
                                  CONSTRAINT fk_resume_candidate FOREIGN KEY (candidate_id) REFERENCES users (id)
);

CREATE TABLE screening_results (
                                   id BIGINT AUTO_INCREMENT PRIMARY KEY,
                                   job_id BIGINT NOT NULL,
                                   candidate_user_id BIGINT NULL,
                                   applicant_name VARCHAR(120) NULL,
                                   applicant_email VARCHAR(180) NULL,
                                   resume_document_id BIGINT NOT NULL,
                                   match_score DECIMAL(5, 2) NULL,
                                   matched_skills JSON NULL,
                                   missing_skills JSON NULL,
                                   explanation TEXT NULL,
                                   improvement_tips JSON NULL,
                                   interview_questions JSON NULL,
                                   application_status VARCHAR(20) NOT NULL DEFAULT 'APPLIED',
                                   screening_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
                                   error_message VARCHAR(500) NULL,
                                   screened_at TIMESTAMP NULL,
                                   created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                   updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                                   CONSTRAINT fk_result_job FOREIGN KEY (job_id) REFERENCES job_postings (id),
                                   CONSTRAINT fk_result_candidate FOREIGN KEY (candidate_user_id) REFERENCES users (id),
                                   CONSTRAINT fk_result_resume FOREIGN KEY (resume_document_id) REFERENCES resume_documents (id),
    -- In MySQL 8, multiple NULL candidate_user_id values for the same job are allowed
    -- (for HR batch uploads), while a registered candidate can only apply once per job.
                                   CONSTRAINT uq_job_candidate UNIQUE (job_id, candidate_user_id),
                                   INDEX idx_results_job_score (job_id, match_score),
                                   INDEX idx_results_job_screening (job_id, screening_status)
);

CREATE TABLE application_status_history (
                                            id BIGINT AUTO_INCREMENT PRIMARY KEY,
                                            screening_result_id BIGINT NOT NULL,
                                            changed_by_user_id BIGINT NOT NULL,
                                            old_status VARCHAR(20) NOT NULL,
                                            new_status VARCHAR(20) NOT NULL,
                                            note VARCHAR(500) NULL,
                                            changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                            CONSTRAINT fk_history_result FOREIGN KEY (screening_result_id) REFERENCES screening_results (id),
                                            CONSTRAINT fk_history_user FOREIGN KEY (changed_by_user_id) REFERENCES users (id)
);