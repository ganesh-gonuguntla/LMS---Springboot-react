package com.example.lms.service.impl;

import com.example.lms.dto.request.UserRegistrationRequest;
import com.example.lms.dto.response.UserResponse;
import com.example.lms.entity.User;
import com.example.lms.enums.Role;
import com.example.lms.mapper.UserMapper;
import com.example.lms.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private UserMapper userMapper;

    @InjectMocks
    private UserServiceImpl userService;

    @Test
    void registerUserShouldCreateUserResponse() {
        UserRegistrationRequest request = new UserRegistrationRequest(
                "student1",
                "student@example.com",
                "Password123",
                "Jane",
                "Doe",
                "STUDENT"
        );

        when(userRepository.existsByUsername("student1")).thenReturn(false);
        when(userRepository.existsByEmail("student@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Password123")).thenReturn("encoded-password");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setId(1L);
            return user;
        });
        when(userMapper.toResponse(any(User.class))).thenReturn(new UserResponse(
                1L,
                "student1",
                "student@example.com",
                "Jane",
                "Doe",
                Set.of(Role.ROLE_STUDENT.name()),
                null
        ));

        UserResponse response = userService.registerUser(request);

        assertNotNull(response);
        assertEquals("student1", response.username());
        assertEquals("student@example.com", response.email());
        assertEquals("Jane", response.firstName());
    }
}
