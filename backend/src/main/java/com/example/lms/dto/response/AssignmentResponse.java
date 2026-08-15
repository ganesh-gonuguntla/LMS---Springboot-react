package com.example.lms.dto.response;

import com.example.lms.enums.SubmissionType;

import java.time.LocalDateTime;

public record AssignmentResponse(
        Long id,
        String title,
        String description,
        LocalDateTime dueDate,
        SubmissionType submissionType,
        LocalDateTime createdAt,
        String documentName,
        String documentContent,
        String allowedFileType
) {
}
