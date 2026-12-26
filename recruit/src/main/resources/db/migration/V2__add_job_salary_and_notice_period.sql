ALTER TABLE job_postings
    ADD COLUMN salary_min DECIMAL(12, 2) NULL,
    ADD COLUMN salary_max DECIMAL(12, 2) NULL,
    ADD COLUMN salary_currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    ADD COLUMN max_notice_period_days INT NULL;
