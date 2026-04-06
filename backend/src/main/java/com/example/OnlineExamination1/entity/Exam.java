package com.example.OnlineExamination1.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "exams")
public class Exam {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String subject;

    private String title;

    @Enumerated(EnumType.STRING)
    private QuestionType questionType;

    private int durationMinutes;

    private String createdBy;

    private String examCode;        // e.g. "EX4821"

    private LocalDateTime expiryDate; // exam code expires after this

    @OneToMany(mappedBy = "exam", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<Question> questions;

    public enum QuestionType {
        MCQ, TRUE_FALSE, SHORT_ANSWER
    }
}
