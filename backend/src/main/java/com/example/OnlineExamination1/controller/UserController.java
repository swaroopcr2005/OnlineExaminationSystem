package com.example.OnlineExamination1.controller;

import com.example.OnlineExamination1.dto.ExamResultResponse;
import com.example.OnlineExamination1.dto.SubmissionDetailResponse;
import com.example.OnlineExamination1.dto.SubmitExamRequest;
import com.example.OnlineExamination1.entity.Exam;
import com.example.OnlineExamination1.entity.Question;
import com.example.OnlineExamination1.entity.UserEntity;
import com.example.OnlineExamination1.service.ExamService;
import com.example.OnlineExamination1.service.SubmissionService;
import com.example.OnlineExamination1.service.UserService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private ExamService examService;

    @Autowired
    private SubmissionService submissionService;

    // Get profile
    @GetMapping("/profile")
    public UserEntity getProfile(Authentication auth) {
        return userService.getUserProfile(auth.getName());
    }

    // Get all available exams
    @GetMapping("/exams")
    public List<Exam> getAllExams() {
        return examService.getAllExams();
    }

    // Join exam by code
    @PostMapping("/exam/join")
    public ResponseEntity<?> joinByCode(@RequestBody Map<String, String> body) {
        try {
            String code = body.get("examCode");
            Exam exam = examService.getExamByCode(code);
            return ResponseEntity.ok(exam);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Get exam details
    @GetMapping("/exam/{examId}")
    public Exam getExam(@PathVariable Long examId) {
        return examService.getExamById(examId);
    }

    // Get questions for exam
    @GetMapping("/exam/{examId}/questions")
    public List<Question> getQuestions(@PathVariable Long examId) {
        return examService.getQuestions(examId);
    }

    // Submit exam
    @PostMapping("/exam/{examId}/submit")
    public ResponseEntity<?> submitExam(@PathVariable Long examId,
                                         @RequestBody SubmitExamRequest request,
                                         Authentication auth) {
        try {
            ExamResultResponse result = submissionService.submitExam(examId, request, auth.getName());
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Get my results
    @GetMapping("/results")
    public List<ExamResultResponse> getMyResults(Authentication auth) {
        return submissionService.getMyResults(auth.getName());
    }

    // Get detailed breakdown of one submission (student's own)
    @GetMapping("/results/{submissionId}/detail")
    public ResponseEntity<?> getMySubmissionDetail(@PathVariable Long submissionId, Authentication auth) {
        try {
            SubmissionDetailResponse detail = submissionService.getSubmissionDetail(submissionId);
            return ResponseEntity.ok(detail);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
