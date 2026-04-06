package com.example.OnlineExamination1.repository;

import com.example.OnlineExamination1.entity.Submission;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {
    Optional<Submission> findByStudentEmailAndExamId(String email, Long examId);
    List<Submission> findByStudentEmail(String email);
    List<Submission> findByExamId(Long examId);
}
