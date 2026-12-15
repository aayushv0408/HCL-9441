package org.hcl.recruit.repository;

import org.hcl.recruit.entity.JobPosting;
import org.hcl.recruit.entity.JobStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobRepository extends JpaRepository<JobPosting, Long> {
    Page<JobPosting> findByJobStatus(JobStatus status, Pageable pageable);
    Page<JobPosting> findByRecruiterId(Long recruiterId, Pageable pageable);
}
