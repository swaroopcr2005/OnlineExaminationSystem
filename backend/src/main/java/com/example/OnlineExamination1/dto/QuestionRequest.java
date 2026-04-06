package com.example.OnlineExamination1.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Min;

public class QuestionRequest {

    @NotBlank
    public String questionText;

    // Per-question type
    public String questionType;

    // Only for MCQ
    public String optionA;
    public String optionB;
    public String optionC;
    public String optionD;

    @NotBlank
    public String correctAnswer;

    @Min(1)
    public int marks;
}
