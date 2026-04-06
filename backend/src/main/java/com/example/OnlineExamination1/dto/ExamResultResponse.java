package com.example.OnlineExamination1.dto;

import java.time.LocalDateTime;

public class ExamResultResponse {

    public Long submissionId;
    public String examTitle;
    public String studentEmail;
    public String studentName;
    public int score;
    public int totalMarks;
    public String percentage;
    public String grade;
    public LocalDateTime submittedAt;
    public boolean retaken;
    public boolean retakeAllowed;

    public ExamResultResponse(Long submissionId, String examTitle, String studentEmail, String studentName, int score, int totalMarks, LocalDateTime submittedAt, boolean retaken, boolean retakeAllowed) {
        this.submissionId = submissionId;
        this.examTitle = examTitle;
        this.studentEmail = studentEmail;
        this.studentName = studentName;
        this.score = score;
        this.totalMarks = totalMarks;
        this.submittedAt = submittedAt;
        this.retaken = retaken;
        this.retakeAllowed = retakeAllowed;
        double pct = totalMarks == 0 ? 0 : (score * 100.0 / totalMarks);
        this.percentage = String.format("%.1f%%", pct);
        this.grade = pct >= 90 ? "A+" : pct >= 80 ? "A" : pct >= 70 ? "B" : pct >= 60 ? "C" : pct >= 50 ? "D" : "F";
    }
}
