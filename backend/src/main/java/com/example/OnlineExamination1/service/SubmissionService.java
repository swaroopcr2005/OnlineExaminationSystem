package com.example.OnlineExamination1.service;

import com.example.OnlineExamination1.dto.ExamResultResponse;
import com.example.OnlineExamination1.dto.SubmissionDetailResponse;
import com.example.OnlineExamination1.dto.SubmitExamRequest;
import com.example.OnlineExamination1.entity.*;
import com.example.OnlineExamination1.repository.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class SubmissionService {

        @Autowired
        private SubmissionRepository submissionRepo;

        @Autowired
        private ExamRepository examRepo;

        @Autowired
        private QuestionRepository questionRepo;

        @Autowired
        private UserRepository userRepo;

        // Student submits exam
        public ExamResultResponse submitExam(Long examId, SubmitExamRequest request, String studentEmail) {

                Exam exam = examRepo.findById(examId)
                                .orElseThrow(() -> new RuntimeException("Exam not found"));

                boolean isRetake = false;
                Submission existing = submissionRepo.findByStudentEmailAndExamId(studentEmail, examId).orElse(null);

                if (existing != null) {
                        if (!existing.isRetakeAllowed())
                                throw new RuntimeException("You have already attempted this exam");
                        // Delete old submission to allow retake
                        submissionRepo.delete(existing);
                        isRetake = true;
                }

                List<Question> questions = questionRepo.findByExamId(examId);

                int score = 0;
                int totalMarks = 0;
                List<Answer> answerList = new ArrayList<>();

                for (Question question : questions) {
                        totalMarks += question.getMarks();
                        String studentAnswer = request.answers.getOrDefault(question.getId(), "").trim().toUpperCase();
                        String correctAnswer = question.getCorrectAnswer().trim().toUpperCase();
                        boolean isCorrect = studentAnswer.equals(correctAnswer);
                        int marksAwarded = isCorrect ? question.getMarks() : 0;
                        score += marksAwarded;
                        Answer answer = new Answer();
                        answer.setQuestion(question);
                        answer.setStudentAnswer(studentAnswer);
                        answer.setCorrect(isCorrect);
                        answer.setMarksAwarded(marksAwarded);
                        answerList.add(answer);
                }

                Submission submission = new Submission();
                submission.setStudentEmail(studentEmail);
                submission.setExam(exam);
                submission.setScore(score);
                submission.setTotalMarks(totalMarks);
                submission.setSubmittedAt(LocalDateTime.now());
                submission.setRetaken(isRetake);
                submission.setRetakeAllowed(false);

                Submission saved = submissionRepo.save(submission);
                for (Answer answer : answerList)
                        answer.setSubmission(saved);
                saved.setAnswers(answerList);
                submissionRepo.save(saved);

                return new ExamResultResponse(saved.getId(), exam.getTitle(), studentEmail,
                                userRepo.findByEmail(studentEmail).map(u -> u.getName()).orElse(studentEmail),
                                score, totalMarks, saved.getSubmittedAt(), isRetake, false);
        }

        // Admin: allow one retake for a student
        public void allowRetake(Long submissionId) {
                Submission submission = submissionRepo.findById(submissionId)
                                .orElseThrow(() -> new RuntimeException("Submission not found"));
                if (submission.isRetaken())
                        throw new RuntimeException("Student has already used their retake");
                submission.setRetakeAllowed(true);
                submissionRepo.save(submission);
        }

        // Student: get their own results
        public List<ExamResultResponse> getMyResults(String studentEmail) {
                return submissionRepo.findByStudentEmail(studentEmail).stream()
                                .map(s -> new ExamResultResponse(s.getId(), s.getExam().getTitle(), s.getStudentEmail(),
                                                userRepo.findByEmail(s.getStudentEmail()).map(u -> u.getName())
                                                                .orElse(s.getStudentEmail()),
                                                s.getScore(), s.getTotalMarks(), s.getSubmittedAt(), s.isRetaken(),
                                                s.isRetakeAllowed()))
                                .collect(Collectors.toList());
        }

        public List<ExamResultResponse> getResultsByExam(Long examId) {
                return submissionRepo.findByExamId(examId).stream()
                                .map(s -> new ExamResultResponse(s.getId(), s.getExam().getTitle(), s.getStudentEmail(),
                                                userRepo.findByEmail(s.getStudentEmail()).map(u -> u.getName())
                                                                .orElse(s.getStudentEmail()),
                                                s.getScore(), s.getTotalMarks(), s.getSubmittedAt(), s.isRetaken(),
                                                s.isRetakeAllowed()))
                                .collect(Collectors.toList());
        }

        // Get detailed breakdown of a single submission (questions + correct/wrong)
        public SubmissionDetailResponse getSubmissionDetail(Long submissionId) {
                Submission submission = submissionRepo.findById(submissionId)
                                .orElseThrow(() -> new RuntimeException("Submission not found"));

                String studentName = userRepo.findByEmail(submission.getStudentEmail())
                                .map(u -> u.getName()).orElse(submission.getStudentEmail());

                // Build a map of questionId -> Answer for quick lookup
                Map<Long, com.example.OnlineExamination1.entity.Answer> answerMap = submission.getAnswers().stream()
                                .collect(Collectors.toMap(
                                                a -> a.getQuestion().getId(),
                                                a -> a,
                                                (a, b) -> a));

                List<com.example.OnlineExamination1.entity.Question> questions = questionRepo
                                .findByExamId(submission.getExam().getId());

                List<SubmissionDetailResponse.QuestionResult> results = questions.stream().map(q -> {
                        com.example.OnlineExamination1.entity.Answer ans = answerMap.get(q.getId());
                        String studentAnswer = ans != null ? ans.getStudentAnswer() : "";
                        boolean correct = ans != null && ans.isCorrect();
                        int marksAwarded = ans != null ? ans.getMarksAwarded() : 0;
                        String qType = q.getQuestionType() != null ? q.getQuestionType()
                                        : submission.getExam().getQuestionType().name();
                        return new SubmissionDetailResponse.QuestionResult(
                                        q.getId(), q.getQuestionText(), qType,
                                        q.getOptionA(), q.getOptionB(), q.getOptionC(), q.getOptionD(),
                                        q.getCorrectAnswer(), studentAnswer, correct, q.getMarks(), marksAwarded);
                }).collect(Collectors.toList());

                return new SubmissionDetailResponse(submission.getId(), submission.getExam().getTitle(),
                                studentName, submission.getScore(), submission.getTotalMarks(), results);
        }
}