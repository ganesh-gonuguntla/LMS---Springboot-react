package com.example.lms.dto.request;

import jakarta.validation.constraints.NotBlank;

public record AssignmentSubmissionRequest(
        @NotBlank(message = "Content is required") String content,
        String fileName,
        String fileContent
) {
}
