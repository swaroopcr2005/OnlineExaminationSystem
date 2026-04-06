package com.example.OnlineExamination1.service;

import com.example.OnlineExamination1.entity.UserEntity;
import com.example.OnlineExamination1.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    @Autowired
    private UserRepository repo;

    public UserEntity getUserProfile(String email) {
        return repo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}