package com.foldform.api.auth;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

public interface UserAccountRepository extends JpaRepository<UserAccountEntity, UUID> {
    Optional<UserAccountEntity> findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByEmailAndIdNot(String email, UUID id);
    List<UserAccountEntity> findTop100ByOrderByCreatedAtDesc();
    List<UserAccountEntity> findTop100ByRoleOrderByCreatedAtDesc(UserRole role);
    long countByRoleAndEnabledTrue(UserRole role);
}
