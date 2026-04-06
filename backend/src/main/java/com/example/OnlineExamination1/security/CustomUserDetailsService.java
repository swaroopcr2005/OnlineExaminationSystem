package com.example.OnlineExamination1.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.example.OnlineExamination1.entity.UserEntity;
import com.example.OnlineExamination1.repository.UserRepository;

@Service
public class CustomUserDetailsService implements UserDetailsService {
    @Autowired
    private UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email){
        UserEntity userEntity = userRepository.findByEmail(email)
        .orElseThrow(()->new UsernameNotFoundException("user not found"));

        return org.springframework.security.core.userdetails.User
        .withUsername(userEntity.getEmail())
        .password(userEntity.getPassword())
        .roles(userEntity.getRole())
        .build();
    }
}
