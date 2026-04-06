package com.example.OnlineExamination1.repository;

import com.example.OnlineExamination1.entity.Exam;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ExamRepository extends JpaRepository<Exam, Long> {
    List<Exam> findByCreatedBy(String email);
    Optional<Exam> findByExamCode(String examCode);
}
