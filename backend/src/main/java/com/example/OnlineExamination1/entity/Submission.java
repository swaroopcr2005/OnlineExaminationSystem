package com.example.OnlineExamination1.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "submissions")
public class Submission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String studentEmail;

    @ManyToOne
    @JoinColumn(name = "exam_id")
    private Exam exam;

    private int score;
    private int totalMarks;

    private LocalDateTime submittedAt;

    private boolean retakeAllowed = false;

    private boolean retaken = false;

    @OneToMany(mappedBy = "submission", cascade = CascadeType.ALL)
    private List<Answer> answers;
}
