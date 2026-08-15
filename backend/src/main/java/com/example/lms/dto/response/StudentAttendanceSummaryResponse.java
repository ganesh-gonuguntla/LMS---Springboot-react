package com.example.lms.dto.response;

public record StudentAttendanceSummaryResponse(
        Long studentId,
        String username,
        String firstName,
        String lastName,
        double attendancePercentage
) {
}
