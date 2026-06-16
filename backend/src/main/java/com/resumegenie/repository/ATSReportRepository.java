package com.resumegenie.repository;

import com.resumegenie.entity.ATSReport;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface ATSReportRepository extends JpaRepository<ATSReport, Long> {
    Page<ATSReport> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    long countByUserId(Long userId);

    @Query("SELECT AVG(a.atsScore) FROM ATSReport a WHERE a.user.id = :userId")
    Double findAverageScoreByUserId(Long userId);
}
