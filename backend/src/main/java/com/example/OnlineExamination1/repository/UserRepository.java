package com.example.OnlineExamination1.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.example.OnlineExamination1.entity.UserEntity;

public interface UserRepository extends JpaRepository<UserEntity,Long> {
    Optional<UserEntity> findByEmail(String email);
    
      @Query("SELECT COUNT(DISTINCT u) FROM UserEntity u WHERE u.role = 'USER'")
    long countStudents();

    @Query("SELECT u FROM UserEntity u WHERE u.role = 'USER'")
    java.util.List<UserEntity> findAllStudents();
}
