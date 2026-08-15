package com.example.lms.dto.response;

import java.time.LocalDate;

public record AttendanceResponse(
        Long id,
        Long studentId,
        String studentName,
        LocalDate date,
        String status
) {
}
