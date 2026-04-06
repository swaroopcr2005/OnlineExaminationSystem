package com.example.OnlineExamination1.controller;

import com.example.OnlineExamination1.dto.ExamRequest;
import com.example.OnlineExamination1.dto.ExamResultResponse;
import com.example.OnlineExamination1.dto.QuestionRequest;
import com.example.OnlineExamination1.dto.SubmissionDetailResponse;
import com.example.OnlineExamination1.entity.Exam;
import com.example.OnlineExamination1.repository.UserRepository;
import com.example.OnlineExamination1.service.ExamService;
import com.example.OnlineExamination1.service.SubmissionService;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private ExamService examService;

    @Autowired
    private SubmissionService submissionService;

    @Autowired
    private UserRepository userRepo;

    // Get admin's own exams
    @GetMapping("/exams")
    public ResponseEntity<?> getMyExams(Authentication auth) {
        try {
            return ResponseEntity.ok(examService.getExamsByAdmin(auth.getName()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Create exam
    @PostMapping("/exam")
    public ResponseEntity<?> createExam(@Valid @RequestBody ExamRequest request, Authentication auth) {
        try {
            Exam exam = examService.createExam(request, auth.getName());
            return ResponseEntity.ok(exam);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Add question to exam
    @PostMapping("/exam/{examId}/question")
    public ResponseEntity<?> addQuestion(@PathVariable Long examId,
                                @Valid @RequestBody QuestionRequest request, Authentication auth) {
        try {
            return ResponseEntity.ok(examService.addQuestion(examId, request, auth.getName()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Update question
    @PutMapping("/question/{questionId}")
    public ResponseEntity<?> updateQuestion(@PathVariable Long questionId,
                                   @Valid @RequestBody QuestionRequest request, Authentication auth) {
        try {
            return ResponseEntity.ok(examService.updateQuestion(questionId, request, auth.getName()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Delete question
    @DeleteMapping("/question/{questionId}")
    public ResponseEntity<?> deleteQuestion(@PathVariable Long questionId, Authentication auth) {
        try {
            return ResponseEntity.ok(examService.deleteQuestion(questionId, auth.getName()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Delete exam
    @DeleteMapping("/exam/{examId}")
    public ResponseEntity<?> deleteExam(@PathVariable Long examId, Authentication auth) {
        try {
            return ResponseEntity.ok(examService.deleteExam(examId, auth.getName()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Allow retake for a student submission
    @PostMapping("/submission/{submissionId}/allow-retake")
    public ResponseEntity<?> allowRetake(@PathVariable Long submissionId) {
        try {
            submissionService.allowRetake(submissionId);
            return ResponseEntity.ok("Retake allowed");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Get detailed breakdown of a student submission (teacher view)
    @GetMapping("/submission/{submissionId}/detail")
    public ResponseEntity<?> getSubmissionDetail(@PathVariable Long submissionId) {
        try {
            return ResponseEntity.ok(submissionService.getSubmissionDetail(submissionId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // View all results for an exam
    @GetMapping("/exam/{examId}/results")
    public ResponseEntity<?> getResults(@PathVariable Long examId) {
        try {
            return ResponseEntity.ok(submissionService.getResultsByExam(examId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Stats
    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        try {
            Map<String, Long> stats = new HashMap<>();
            stats.put("students", userRepo.countStudents());
            return ResponseEntity.ok(stats);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Get all enrolled students
    @GetMapping("/students")
    public ResponseEntity<?> getStudents() {
        try {
            var students = userRepo.findAllStudents().stream()
                .map(u -> Map.of("id", u.getId(), "name", u.getName(), "email", u.getEmail()))
                .toList();
            return ResponseEntity.ok(students);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
