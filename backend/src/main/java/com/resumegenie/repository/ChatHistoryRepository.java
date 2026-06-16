package com.resumegenie.repository;

import com.resumegenie.entity.ChatHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatHistoryRepository extends JpaRepository<ChatHistory, Long> {
    List<ChatHistory> findByUserIdAndSessionIdOrderByCreatedAtAsc(Long userId, String sessionId);

    @Query("SELECT DISTINCT ch.sessionId FROM ChatHistory ch WHERE ch.user.id = :userId ORDER BY ch.sessionId DESC")
    List<String> findDistinctSessionIdsByUserId(Long userId);

    void deleteByUserIdAndSessionId(Long userId, String sessionId);
}
