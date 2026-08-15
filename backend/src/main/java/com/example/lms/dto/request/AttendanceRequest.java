package com.example.lms.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record AttendanceRequest(
        @NotNull(message = "Student ID is required") Long studentId,
        @NotNull(message = "Date is required") LocalDate date,
        @NotBlank(message = "Attendance status is required") String status
) {
}
