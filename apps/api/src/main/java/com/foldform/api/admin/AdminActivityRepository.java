package com.foldform.api.admin;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminActivityRepository extends JpaRepository<AdminActivityEntity, UUID> {
    List<AdminActivityEntity> findTop100ByOrderByCreatedAtDesc();
}
