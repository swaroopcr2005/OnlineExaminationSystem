package com.example.OnlineExamination1.dto;

import java.util.List;

public class SubmissionDetailResponse {

    public Long submissionId;
    public String examTitle;
    public String studentName;
    public int score;
    public int totalMarks;
    public String percentage;
    public String grade;
    public List<QuestionResult> questions;

    public SubmissionDetailResponse(Long submissionId, String examTitle, String studentName,
                                     int score, int totalMarks, List<QuestionResult> questions) {
        this.submissionId = submissionId;
        this.examTitle = examTitle;
        this.studentName = studentName;
        this.score = score;
        this.totalMarks = totalMarks;
        this.questions = questions;
        double pct = totalMarks == 0 ? 0 : (score * 100.0 / totalMarks);
        this.percentage = String.format("%.1f%%", pct);
        this.grade = pct >= 90 ? "A+" : pct >= 80 ? "A" : pct >= 70 ? "B" : pct >= 60 ? "C" : pct >= 50 ? "D" : "F";
    }

    public static class QuestionResult {
        public Long questionId;
        public String questionText;
        public String questionType;
        public String optionA;
        public String optionB;
        public String optionC;
        public String optionD;
        public String correctAnswer;
        public String studentAnswer;
        public boolean correct;
        public int marks;
        public int marksAwarded;

        public QuestionResult(Long questionId, String questionText, String questionType,
                              String optionA, String optionB, String optionC, String optionD,
                              String correctAnswer, String studentAnswer,
                              boolean correct, int marks, int marksAwarded) {
            this.questionId = questionId;
            this.questionText = questionText;
            this.questionType = questionType;
            this.optionA = optionA;
            this.optionB = optionB;
            this.optionC = optionC;
            this.optionD = optionD;
            this.correctAnswer = correctAnswer;
            this.studentAnswer = studentAnswer;
            this.correct = correct;
            this.marks = marks;
            this.marksAwarded = marksAwarded;
        }
    }
}
