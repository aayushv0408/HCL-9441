package org.hcl.recruit.repository;

import org.hcl.recruit.entity.ApplicationStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ApplicationStatusHistoryRepository extends JpaRepository<ApplicationStatusHistory, Long> {
    List<ApplicationStatusHistory> findByScreeningResultIdOrderByChangedAtDesc(Long screeningResultId);
}
