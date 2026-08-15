package com.example.lms.service.impl;

import com.example.lms.dto.request.AssignmentSubmissionRequest;
import com.example.lms.entity.Assignment;
import com.example.lms.entity.User;
import com.example.lms.exception.BadRequestException;
import com.example.lms.repository.AssignmentRepository;
import com.example.lms.repository.AssignmentSubmissionRepository;
import com.example.lms.repository.AttendanceRepository;
import com.example.lms.repository.UserRepository;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AssignmentServiceImplTest {

    @Test
    void shouldRejectSubmissionAfterDeadline() {
        AssignmentRepository assignmentRepository = mock(AssignmentRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        AssignmentSubmissionRepository submissionRepository = mock(AssignmentSubmissionRepository.class);

        AssignmentServiceImpl assignmentService = new AssignmentServiceImpl(
                assignmentRepository,
                userRepository,
                submissionRepository,
                mock(AttendanceRepository.class)
        );

        Assignment assignment = new Assignment();
        assignment.setId(1L);
        assignment.setTitle("Java Basics");
        assignment.setDescription("Complete the exercise");
        assignment.setDueDate(LocalDateTime.now().minusHours(1));

        User student = new User();
        student.setId(2L);
        student.setUsername("student");

        when(assignmentRepository.findById(1L)).thenReturn(Optional.of(assignment));
        when(userRepository.findById(2L)).thenReturn(Optional.of(student));
        when(submissionRepository.existsByAssignmentIdAndStudentId(1L, 2L)).thenReturn(false);

        AssignmentSubmissionRequest request = new AssignmentSubmissionRequest("Completed", null, null);

        Throwable exception = assertThrows(BadRequestException.class, () -> assignmentService.submitAssignment(1L, 2L, request));
        assertNotNull(exception);
    }
}
