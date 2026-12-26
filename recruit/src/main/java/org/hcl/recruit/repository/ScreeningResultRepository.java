package org.hcl.recruit.repository;

import org.hcl.recruit.entity.ApplicationStatus;
import org.hcl.recruit.entity.ScreeningResult;
import org.hcl.recruit.entity.ScreeningStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface ScreeningResultRepository extends JpaRepository<ScreeningResult, Long> {
    boolean existsByJobIdAndCandidateId(Long jobId, Long candidateId);
    Page<ScreeningResult> findByJobIdOrderByMatchScoreDescScreenedAtDesc(Long jobId, Pageable pageable);
    List<ScreeningResult> findByJobIdAndScreeningStatusIn(Long jobId, Collection<ScreeningStatus> statuses);
    Page<ScreeningResult> findByCandidateIdOrderByCreatedAtDesc(Long candidateId, Pageable pageable);
    List<ScreeningResult> findByJobIdOrderByMatchScoreDescScreenedAtDesc(Long jobId);
    List<ScreeningResult> findByJobIdAndApplicationStatusOrderByMatchScoreDescScreenedAtDesc(
            Long jobId,
            ApplicationStatus applicationStatus
    );
}
