package com.example.OnlineExamination1.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.example.OnlineExamination1.entity.Exam.QuestionType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import java.time.LocalDateTime;

public class ExamRequest {

    @NotBlank
    public String subject;

    @NotBlank
    public String title;

    @NotNull
    public QuestionType questionType;

    @Min(1)
    public int durationMinutes;

    @NotBlank
    public String examCode;

    @NotNull
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    public LocalDateTime expiryDate;
}
