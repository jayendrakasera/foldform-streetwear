package com.foldform.api.auth;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserAccountRepository extends JpaRepository<UserAccountEntity, UUID> {
    Optional<UserAccountEntity> findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByEmailAndIdNot(String email, UUID id);
    List<UserAccountEntity> findTop100ByOrderByCreatedAtDesc();
    List<UserAccountEntity> findTop100ByRoleOrderByCreatedAtDesc(UserRole role);
    long countByRoleAndEnabledTrue(UserRole role);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from UserAccountEntity a where a.role = :role and a.enabled = true")
    List<UserAccountEntity> findActiveByRoleForUpdate(@Param("role") UserRole role);
}
