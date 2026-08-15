package com.example.lms.dto.response;

import java.time.LocalDateTime;

public record SubmissionResponse(
        Long id,
        Long studentId,
        String studentName,
        String content,
        String fileName,
        String fileContent,
        LocalDateTime submittedAt
) {
}
