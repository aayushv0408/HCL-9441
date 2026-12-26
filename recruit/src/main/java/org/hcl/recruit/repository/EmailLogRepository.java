package org.hcl.recruit.repository;

import org.hcl.recruit.entity.EmailLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EmailLogRepository extends JpaRepository<EmailLog, Long> {
    List<EmailLog> findByJobIdOrderBySentAtDesc(Long jobId);
    List<EmailLog> findByScreeningResultIdOrderBySentAtDesc(Long screeningResultId);
}
