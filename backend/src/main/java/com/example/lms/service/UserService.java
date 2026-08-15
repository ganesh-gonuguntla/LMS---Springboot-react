package com.example.lms.service;

import com.example.lms.dto.request.UserRegistrationRequest;
import com.example.lms.dto.response.UserResponse;

import com.example.lms.dto.request.UserLoginRequest;

public interface UserService {

    UserResponse registerUser(UserRegistrationRequest request);
    UserResponse loginUser(UserLoginRequest request);
}
