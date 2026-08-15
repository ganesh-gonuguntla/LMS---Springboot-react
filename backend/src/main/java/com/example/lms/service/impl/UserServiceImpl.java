package com.example.lms.service.impl;

import com.example.lms.dto.request.UserRegistrationRequest;
import com.example.lms.dto.request.UserLoginRequest;
import com.example.lms.exception.ResourceNotFoundException;
import com.example.lms.dto.response.UserResponse;
import com.example.lms.entity.User;
import com.example.lms.enums.Role;
import com.example.lms.exception.BadRequestException;
import com.example.lms.exception.DuplicateResourceException;
import com.example.lms.mapper.UserMapper;
import com.example.lms.repository.UserRepository;
import com.example.lms.service.UserService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

// @Service marks this class as a Spring service bean.
// Constructor injection is used explicitly so the dependencies are clear and testable.
@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserMapper userMapper;

    public UserServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder, UserMapper userMapper) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.userMapper = userMapper;
    }


    // @Transactional ensures the method runs atomically.
    @Override
    @Transactional
    public UserResponse registerUser(UserRegistrationRequest request) {
        validateRegistrationRequest(request);

        if (userRepository.existsByUsername(request.username())) {
            throw new DuplicateResourceException("Username is already taken");
        }

        if (userRepository.existsByEmail(request.email())) {
            throw new DuplicateResourceException("Email is already registered");
        }

        Role role = resolveRole(request.role());

        User user = new User();
        user.setUsername(request.username());
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());
        user.setRoles(Set.of(role));

        User savedUser = userRepository.save(user);
        return userMapper.toResponse(savedUser);
    }

    private void validateRegistrationRequest(UserRegistrationRequest request) {
        if (request == null) {
            throw new BadRequestException("Registration request cannot be null");
        }

        if (request.username() == null || request.username().isBlank()) {
            throw new BadRequestException("Username is required");
        }

        if (request.email() == null || request.email().isBlank()) {
            throw new BadRequestException("Email is required");
        }

        if (request.password() == null || request.password().isBlank()) {
            throw new BadRequestException("Password is required");
        }
    }

    private Role resolveRole(String roleValue) {
        if (roleValue == null) {
            throw new BadRequestException("Role is required");
        }

        return switch (roleValue.trim().toUpperCase()) {
            case "TEACHER" -> Role.ROLE_TEACHER;
            case "STUDENT" -> Role.ROLE_STUDENT;
            default -> throw new BadRequestException("Role must be TEACHER or STUDENT");
        };
    }

    @Override
    public UserResponse loginUser(UserLoginRequest request) {
        if (request == null) {
            throw new BadRequestException("Login request cannot be null");
        }

        if (request.email() == null || request.email().isBlank()) {
            throw new BadRequestException("Email is required");
        }

        if (request.password() == null || request.password().isBlank()) {
            throw new BadRequestException("Password is required");
        }

        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with this email"));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new BadRequestException("Invalid email or password");
        }

        return userMapper.toResponse(user);
    }
}
