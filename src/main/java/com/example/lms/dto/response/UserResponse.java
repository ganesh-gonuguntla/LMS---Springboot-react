package com.example.lms.dto.response;

import java.time.Instant;
import java.util.Set;

// Response DTO returns a safe, client-friendly representation of the user.
// It deliberately avoids exposing sensitive fields such as the password.
public record UserResponse(
        Long id,
        String username,
        String email,
        String firstName,
        String lastName,
        Set<String> roles,
        Instant createdAt
) {
}
