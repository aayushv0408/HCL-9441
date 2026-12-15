package org.hcl.recruit.repository;

import org.hcl.recruit.entity.ResumeDocument;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResumeDocumentRepository extends JpaRepository<ResumeDocument, Long> {
}
