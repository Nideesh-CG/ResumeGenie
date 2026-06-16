package com.resumegenie.repository;

import com.resumegenie.entity.Resume;
import com.resumegenie.entity.enums.ResumeStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ResumeRepository extends JpaRepository<Resume, Long> {
    Page<Resume> findByUserIdOrderByUpdatedAtDesc(Long userId, Pageable pageable);
    Page<Resume> findByUserIdAndStatusOrderByUpdatedAtDesc(Long userId, ResumeStatus status, Pageable pageable);
    long countByUserId(Long userId);
}
