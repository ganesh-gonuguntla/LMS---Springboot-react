package com.example.lms.dto.response;

import java.util.List;

public record StudentDetailResponse(
        Long id,
        String name,
        List<AttendanceRecordResponse> attendanceLog,
        boolean completedRecent,
        List<Long> submittedAssignmentIds
) {
}
