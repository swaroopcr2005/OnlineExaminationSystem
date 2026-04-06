package com.example.OnlineExamination1.service;

import com.example.OnlineExamination1.dto.ExamRequest;
import com.example.OnlineExamination1.dto.QuestionRequest;
import com.example.OnlineExamination1.entity.Exam;
import com.example.OnlineExamination1.entity.Question;
import com.example.OnlineExamination1.repository.ExamRepository;
import com.example.OnlineExamination1.repository.QuestionRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ExamService {

    @Autowired
    private ExamRepository examRepo;

    @Autowired
    private QuestionRepository questionRepo;

    // Admin: create exam
    public Exam createExam(ExamRequest request, String adminEmail) {

        // Check if exam code already exists
        if (examRepo.findByExamCode(request.examCode).isPresent()) {
            throw new RuntimeException("Exam code already exists. Please use a different code.");
        }

        Exam exam = new Exam();
        exam.setSubject(request.subject);
        exam.setTitle(request.title);
        exam.setQuestionType(request.questionType);
        exam.setDurationMinutes(request.durationMinutes);
        exam.setCreatedBy(adminEmail);
        exam.setExamCode(request.examCode.toUpperCase().trim());
        exam.setExpiryDate(request.expiryDate);
        return examRepo.save(exam);
    }

    // Student: find exam by code
    public Exam getExamByCode(String code) {
        Exam exam = examRepo.findByExamCode(code.toUpperCase().trim())
                .orElseThrow(() -> new RuntimeException("Invalid exam code"));

        if (exam.getExpiryDate() != null && LocalDateTime.now().isAfter(exam.getExpiryDate())) {
            throw new RuntimeException("This exam code has expired");
        }

        return exam;
    }

    // Admin: add question to exam
    public Question addQuestion(Long examId, QuestionRequest request) {
        Exam exam = examRepo.findById(examId)
                .orElseThrow(() -> new RuntimeException("Exam not found"));

        Question question = new Question();
        question.setExam(exam);
        question.setQuestionText(request.questionText);
        question.setQuestionType(request.questionType != null ? request.questionType : exam.getQuestionType().name());
        question.setOptionA(request.optionA);
        question.setOptionB(request.optionB);
        question.setOptionC(request.optionC);
        question.setOptionD(request.optionD);
        question.setCorrectAnswer(request.correctAnswer.trim().toUpperCase());
        question.setMarks(request.marks);

        return questionRepo.save(question);
    }

    // Admin: update question
    public Question updateQuestion(Long questionId, QuestionRequest request) {
        Question question = questionRepo.findById(questionId)
                .orElseThrow(() -> new RuntimeException("Question not found"));

        question.setQuestionText(request.questionText);
        if (request.questionType != null) question.setQuestionType(request.questionType);
        question.setOptionA(request.optionA);
        question.setOptionB(request.optionB);
        question.setOptionC(request.optionC);
        question.setOptionD(request.optionD);
        question.setCorrectAnswer(request.correctAnswer.trim().toUpperCase());
        question.setMarks(request.marks);

        return questionRepo.save(question);
    }

    // Get all exams (for students — all exams)
    public List<Exam> getAllExams() {
        return examRepo.findAll();
    }

    // Get exams by admin (for admin dashboard — only their own)
    public List<Exam> getExamsByAdmin(String adminEmail) {
        return examRepo.findByCreatedBy(adminEmail);
    }

    // Admin: delete exam (ownership check)
    public String deleteExam(Long examId, String adminEmail) {
        Exam exam = examRepo.findById(examId)
                .orElseThrow(() -> new RuntimeException("Exam not found"));
        if (!exam.getCreatedBy().equals(adminEmail))
            throw new RuntimeException("You are not authorized to delete this exam");
        examRepo.deleteById(examId);
        return "Exam deleted successfully";
    }

    // Admin: delete exam (no ownership — keep old for internal use)
    public String deleteExam(Long examId) {
        examRepo.deleteById(examId);
        return "Exam deleted successfully";
    }

    // Admin: add question (ownership check)
    public Question addQuestion(Long examId, QuestionRequest request, String adminEmail) {
        Exam exam = examRepo.findById(examId)
                .orElseThrow(() -> new RuntimeException("Exam not found"));
        if (!exam.getCreatedBy().equals(adminEmail))
            throw new RuntimeException("You are not authorized to modify this exam");

        Question question = new Question();
        question.setExam(exam);
        question.setQuestionText(request.questionText);
        question.setQuestionType(request.questionType != null ? request.questionType : exam.getQuestionType().name());
        question.setOptionA(request.optionA);
        question.setOptionB(request.optionB);
        question.setOptionC(request.optionC);
        question.setOptionD(request.optionD);
        question.setCorrectAnswer(request.correctAnswer.trim().toUpperCase());
        question.setMarks(request.marks);
        return questionRepo.save(question);
    }

    // Admin: update question (ownership check)
    public Question updateQuestion(Long questionId, QuestionRequest request, String adminEmail) {
        Question question = questionRepo.findById(questionId)
                .orElseThrow(() -> new RuntimeException("Question not found"));
        if (!question.getExam().getCreatedBy().equals(adminEmail))
            throw new RuntimeException("You are not authorized to modify this question");

        question.setQuestionText(request.questionText);
        if (request.questionType != null) question.setQuestionType(request.questionType);
        question.setOptionA(request.optionA);
        question.setOptionB(request.optionB);
        question.setOptionC(request.optionC);
        question.setOptionD(request.optionD);
        question.setCorrectAnswer(request.correctAnswer.trim().toUpperCase());
        question.setMarks(request.marks);
        return questionRepo.save(question);
    }

    // Admin: delete question (ownership check)
    public String deleteQuestion(Long questionId, String adminEmail) {
        Question question = questionRepo.findById(questionId)
                .orElseThrow(() -> new RuntimeException("Question not found"));
        if (!question.getExam().getCreatedBy().equals(adminEmail))
            throw new RuntimeException("You are not authorized to delete this question");
        questionRepo.deleteById(questionId);
        return "Question deleted successfully";
    }

    // Get exam by id
    public Exam getExamById(Long examId) {
        return examRepo.findById(examId)
                .orElseThrow(() -> new RuntimeException("Exam not found"));
    }

    // Get questions for an exam
    public List<Question> getQuestions(Long examId) {
        return questionRepo.findByExamId(examId);
    }
}
