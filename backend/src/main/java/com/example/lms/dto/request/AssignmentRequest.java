package com.example.lms.dto.request;

import com.example.lms.enums.SubmissionType;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record AssignmentRequest(
        @NotBlank(message = "Title is required") String title,
        @NotBlank(message = "Description is required") String description,
        @NotNull(message = "Due date is required") @Future(message = "Due date must be in the future") LocalDateTime dueDate,
        @NotNull(message = "Submission type is required") SubmissionType submissionType,
        String documentName,
        String documentContent,
        String allowedFileType
) {
}
