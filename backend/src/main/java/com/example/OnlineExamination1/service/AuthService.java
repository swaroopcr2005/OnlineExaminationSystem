package com.example.OnlineExamination1.service;

import com.example.OnlineExamination1.dto.AuthResponse;
import com.example.OnlineExamination1.dto.LoginRequest;
import com.example.OnlineExamination1.dto.RegisterRequest;
import com.example.OnlineExamination1.entity.UserEntity;
import com.example.OnlineExamination1.repository.UserRepository;
import com.example.OnlineExamination1.security.JwtUtil;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    private UserRepository repo;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Value("${admin.code}")
    private String adminCode;

    public String register(RegisterRequest request) {

        // Duplicate email check
        if (repo.findByEmail(request.email).isPresent()) {
            throw new RuntimeException("Email is already registered");
        }

        UserEntity user = new UserEntity();
        user.setName(request.name);
        user.setEmail(request.email);
        user.setPassword(encoder.encode(request.password));
        boolean isAdmin = request.adminCode != null && !request.adminCode.isBlank() && adminCode.equals(request.adminCode);
        user.setRole(isAdmin ? "ADMIN" : "USER");

        repo.save(user);
        return "Registered Successfully";
    }

    public AuthResponse login(LoginRequest request) {

        UserEntity user = repo.findByEmail(request.email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!encoder.matches(request.password, user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        // Role from client is only a UI convenience check — actual permissions come from DB
        if (!user.getRole().equalsIgnoreCase(request.role)) {
            throw new RuntimeException("Wrong role selected for this account");
        }

        String token = jwtUtil.generateToken(user.getEmail());
        return new AuthResponse(token, user.getRole(), user.getName());
    }
}
