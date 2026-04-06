package com.example.OnlineExamination1.dto;

import java.util.Map;

public class SubmitExamRequest {
    // key = questionId, value = student's answer
    public Map<Long, String> answers;
}
