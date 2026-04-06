package com.example.OnlineExamination1.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "questions")
public class Question {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "exam_id")
    private Exam exam;

    private String questionText;

    // Per-question type (MCQ, TRUE_FALSE, SHORT_ANSWER)
    private String questionType;

    // For MCQ options
    private String optionA;
    private String optionB;
    private String optionC;
    private String optionD;

    // For TRUE_FALSE: "TRUE" or "FALSE"
    // For MCQ: "A", "B", "C", or "D"
    // For SHORT_ANSWER: the expected answer text
    private String correctAnswer;

    private int marks;
}
