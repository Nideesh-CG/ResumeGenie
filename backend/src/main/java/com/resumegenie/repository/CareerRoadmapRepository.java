package com.resumegenie.repository;

import com.resumegenie.entity.CareerRoadmap;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CareerRoadmapRepository extends JpaRepository<CareerRoadmap, Long> {
    Page<CareerRoadmap> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
}
