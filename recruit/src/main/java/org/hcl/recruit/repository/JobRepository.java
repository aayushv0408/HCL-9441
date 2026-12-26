package org.hcl.recruit.repository;

import org.hcl.recruit.entity.JobPosting;
import org.hcl.recruit.entity.JobStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface JobRepository extends JpaRepository<JobPosting, Long> {
    Page<JobPosting> findByJobStatus(JobStatus status, Pageable pageable);

    Page<JobPosting> findByRecruiterId(Long recruiterId, Pageable pageable);

    @Query("""
            SELECT j FROM JobPosting j
            WHERE j.jobStatus = :status
              AND (:keyword IS NULL OR :keyword = ''
                   OR LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(j.location) LIKE LOWER(CONCAT('%', :keyword, '%')))
            """)
    Page<JobPosting> searchByStatusAndKeyword(
            @Param("status") JobStatus status,
            @Param("keyword") String keyword,
            Pageable pageable
    );
}
