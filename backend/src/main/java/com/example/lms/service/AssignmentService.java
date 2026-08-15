package com.example.lms.service;

import com.example.lms.dto.request.AssignmentRequest;
import com.example.lms.dto.request.AssignmentSubmissionRequest;
import com.example.lms.dto.response.AssignmentResponse;
import com.example.lms.dto.response.AttendanceResponse;
import com.example.lms.dto.response.StudentAttendanceSummaryResponse;
import com.example.lms.dto.request.AttendanceRequest;

import com.example.lms.dto.response.StudentDetailResponse;
import com.example.lms.dto.response.SubmissionResponse;

import java.util.List;

public interface AssignmentService {
    AssignmentResponse createAssignment(AssignmentRequest request);
    List<AssignmentResponse> getAllAssignments();
    AssignmentResponse submitAssignment(Long assignmentId, Long studentId, AssignmentSubmissionRequest request);
    AttendanceResponse markAttendance(AttendanceRequest request);
    List<AttendanceResponse> getAttendanceForDate(java.time.LocalDate date);
    List<StudentAttendanceSummaryResponse> getStudentsSortedByAttendance();
    List<StudentDetailResponse> getStudentsDetails();
    List<SubmissionResponse> getSubmissionsForAssignment(Long assignmentId);
}
