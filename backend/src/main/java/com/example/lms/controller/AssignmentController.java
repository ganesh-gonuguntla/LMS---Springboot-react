package com.example.lms.controller;

import com.example.lms.dto.request.AssignmentRequest;
import com.example.lms.dto.request.AssignmentSubmissionRequest;
import com.example.lms.dto.request.AttendanceRequest;
import com.example.lms.dto.response.AssignmentResponse;
import com.example.lms.dto.response.AttendanceResponse;
import com.example.lms.dto.response.StudentAttendanceSummaryResponse;
import com.example.lms.dto.response.StudentDetailResponse;
import com.example.lms.dto.response.SubmissionResponse;
import com.example.lms.service.AssignmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/assignments")
public class AssignmentController {

    private final AssignmentService assignmentService;

    public AssignmentController(AssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }


    @PostMapping
    public ResponseEntity<AssignmentResponse> createAssignment(@Valid @RequestBody AssignmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(assignmentService.createAssignment(request));
    }

    @GetMapping
    public ResponseEntity<List<AssignmentResponse>> getAllAssignments() {
        return ResponseEntity.ok(assignmentService.getAllAssignments());
    }

    @PostMapping("/{assignmentId}/submit/{studentId}")
    public ResponseEntity<AssignmentResponse> submitAssignment(
            @PathVariable Long assignmentId,
            @PathVariable Long studentId,
            @Valid @RequestBody AssignmentSubmissionRequest request) {
        return ResponseEntity.ok(assignmentService.submitAssignment(assignmentId, studentId, request));
    }

    @PostMapping("/attendance")
    public ResponseEntity<AttendanceResponse> markAttendance(@Valid @RequestBody AttendanceRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(assignmentService.markAttendance(request));
    }

    @GetMapping("/attendance/{date}")
    public ResponseEntity<List<AttendanceResponse>> getAttendanceForDate(@PathVariable String date) {
        return ResponseEntity.ok(assignmentService.getAttendanceForDate(LocalDate.parse(date)));
    }

    @GetMapping("/teacher/students-by-attendance")
    public ResponseEntity<List<StudentAttendanceSummaryResponse>> getStudentsSortedByAttendance() {
        return ResponseEntity.ok(assignmentService.getStudentsSortedByAttendance());
    }

    @GetMapping("/teacher/students")
    public ResponseEntity<List<StudentDetailResponse>> getStudentsDetails() {
        return ResponseEntity.ok(assignmentService.getStudentsDetails());
    }

    @GetMapping("/{assignmentId}/submissions")
    public ResponseEntity<List<SubmissionResponse>> getSubmissionsForAssignment(@PathVariable Long assignmentId) {
        return ResponseEntity.ok(assignmentService.getSubmissionsForAssignment(assignmentId));
    }
}
