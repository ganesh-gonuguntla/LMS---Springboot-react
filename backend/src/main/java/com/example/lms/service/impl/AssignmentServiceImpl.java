package com.example.lms.service.impl;

import com.example.lms.dto.request.AssignmentRequest;
import com.example.lms.dto.request.AssignmentSubmissionRequest;
import com.example.lms.dto.request.AttendanceRequest;
import com.example.lms.dto.response.AssignmentResponse;
import com.example.lms.dto.response.AttendanceResponse;
import com.example.lms.dto.response.StudentAttendanceSummaryResponse;
import com.example.lms.dto.response.StudentDetailResponse;
import com.example.lms.dto.response.AttendanceRecordResponse;
import com.example.lms.dto.response.SubmissionResponse;
import com.example.lms.entity.Assignment;
import com.example.lms.entity.AssignmentSubmission;
import com.example.lms.entity.Attendance;
import com.example.lms.entity.User;
import com.example.lms.enums.Role;
import com.example.lms.exception.BadRequestException;
import com.example.lms.exception.ResourceNotFoundException;
import com.example.lms.repository.AssignmentRepository;
import com.example.lms.repository.AssignmentSubmissionRepository;
import com.example.lms.repository.AttendanceRepository;
import com.example.lms.repository.UserRepository;
import com.example.lms.service.AssignmentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AssignmentServiceImpl implements AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final UserRepository userRepository;
    private final AssignmentSubmissionRepository submissionRepository;
    private final AttendanceRepository attendanceRepository;

    public AssignmentServiceImpl(
            AssignmentRepository assignmentRepository,
            UserRepository userRepository,
            AssignmentSubmissionRepository submissionRepository,
            AttendanceRepository attendanceRepository) {
        this.assignmentRepository = assignmentRepository;
        this.userRepository = userRepository;
        this.submissionRepository = submissionRepository;
        this.attendanceRepository = attendanceRepository;
    }

    @Override
    @Transactional
    public AssignmentResponse createAssignment(AssignmentRequest request) {
        if (request == null) {
            throw new BadRequestException("Assignment request cannot be null");
        }

        Assignment assignment = new Assignment();
        assignment.setTitle(request.title());
        assignment.setDescription(request.description());
        assignment.setDueDate(request.dueDate());
        assignment.setSubmissionType(request.submissionType());
        assignment.setDocumentName(request.documentName());
        assignment.setDocumentContent(request.documentContent());
        assignment.setAllowedFileType(request.allowedFileType());

        Assignment saved = assignmentRepository.save(assignment);
        return new AssignmentResponse(
                saved.getId(),
                saved.getTitle(),
                saved.getDescription(),
                saved.getDueDate(),
                saved.getSubmissionType(),
                saved.getCreatedAt(),
                saved.getDocumentName(),
                saved.getDocumentContent(),
                saved.getAllowedFileType()
        );
    }

    @Override
    public List<AssignmentResponse> getAllAssignments() {
        return assignmentRepository.findAll().stream()
                .map(assignment -> new AssignmentResponse(
                        assignment.getId(),
                        assignment.getTitle(),
                        assignment.getDescription(),
                        assignment.getDueDate(),
                        assignment.getSubmissionType(),
                        assignment.getCreatedAt(),
                        assignment.getDocumentName(),
                        assignment.getDocumentContent(),
                        assignment.getAllowedFileType()
                ))
                .toList();
    }

    @Override
    @Transactional
    public AssignmentResponse submitAssignment(Long assignmentId, Long studentId, AssignmentSubmissionRequest request) {
        if (request == null || request.content() == null || request.content().isBlank()) {
            throw new BadRequestException("Submission content is required");
        }

        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment not found"));

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        if (student.getRoles().stream().noneMatch(role -> role == Role.ROLE_STUDENT)) {
            throw new BadRequestException("Only students can submit assignments");
        }

        if (submissionRepository.existsByAssignmentIdAndStudentId(assignmentId, studentId)) {
            throw new BadRequestException("Assignment already submitted by this student");
        }

        if (assignment.getDueDate().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Assignment deadline has passed");
        }

        AssignmentSubmission submission = new AssignmentSubmission();
        submission.setAssignment(assignment);
        submission.setStudent(student);
        submission.setContent(request.content());
        submission.setFileName(request.fileName());
        submission.setFileContent(request.fileContent());
        submissionRepository.save(submission);

        return new AssignmentResponse(
                assignment.getId(),
                assignment.getTitle(),
                assignment.getDescription(),
                assignment.getDueDate(),
                assignment.getSubmissionType(),
                assignment.getCreatedAt(),
                assignment.getDocumentName(),
                assignment.getDocumentContent(),
                assignment.getAllowedFileType()
        );
    }

    @Override
    @Transactional
    public AttendanceResponse markAttendance(AttendanceRequest request) {
        if (request == null) {
            throw new BadRequestException("Attendance request cannot be null");
        }

        User student = userRepository.findById(request.studentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        if (student.getRoles().stream().noneMatch(role -> role == Role.ROLE_STUDENT)) {
            throw new BadRequestException("Attendance can only be marked for students");
        }

        String status = request.status();
        if (status == null || (!"present".equalsIgnoreCase(status) && !"late".equalsIgnoreCase(status) && !"absent".equalsIgnoreCase(status))) {
            throw new BadRequestException("Invalid attendance status. Must be 'present', 'late', or 'absent'");
        }

        Attendance existing = attendanceRepository.findByStudentAndDate(student, request.date())
                .orElse(null);

        if (existing != null) {
            existing.setStatus(status);
            Attendance saved = attendanceRepository.save(existing);
            return new AttendanceResponse(saved.getId(), saved.getStudent().getId(), saved.getStudent().getUsername(), saved.getDate(), saved.getStatus());
        }

        Attendance attendance = new Attendance();
        attendance.setStudent(student);
        attendance.setDate(request.date());
        attendance.setStatus(status);
        Attendance saved = attendanceRepository.save(attendance);
        return new AttendanceResponse(saved.getId(), saved.getStudent().getId(), saved.getStudent().getUsername(), saved.getDate(), saved.getStatus());
    }

    @Override
    public List<AttendanceResponse> getAttendanceForDate(LocalDate date) {
        return attendanceRepository.findAllByDate(date).stream()
                .map(attendance -> new AttendanceResponse(
                        attendance.getId(),
                        attendance.getStudent().getId(),
                        attendance.getStudent().getUsername(),
                        attendance.getDate(),
                        attendance.getStatus()))
                .toList();
    }

    @Override
    public List<StudentAttendanceSummaryResponse> getStudentsSortedByAttendance() {
        List<User> students = userRepository.findAll().stream()
                .filter(user -> user.getRoles().stream().anyMatch(role -> role == Role.ROLE_STUDENT))
                .toList();

        List<Attendance> allAttendance = attendanceRepository.findAllByStudentIn(students);
        Map<Long, List<Attendance>> attendanceByStudent = allAttendance.stream()
                .collect(Collectors.groupingBy(att -> att.getStudent().getId()));

        return students.stream()
                .map(student -> {
                    List<Attendance> records = attendanceByStudent.getOrDefault(student.getId(), List.of());

                    double totalScore = 0.0;
                    for (Attendance record : records) {
                        String recStatus = record.getStatus();
                        if ("present".equalsIgnoreCase(recStatus)) {
                            totalScore += 100.0;
                        } else if ("late".equalsIgnoreCase(recStatus)) {
                            totalScore += 50.0;
                        }
                    }
                    double percentage = records.isEmpty() ? 0.0 : totalScore / records.size();

                    return new StudentAttendanceSummaryResponse(
                            student.getId(),
                            student.getUsername(),
                            student.getFirstName(),
                            student.getLastName(),
                            percentage);
                })
                .sorted(Comparator.comparingDouble(StudentAttendanceSummaryResponse::attendancePercentage)
                        .thenComparing(StudentAttendanceSummaryResponse::username))
                .toList();
    }

    @Override
    public List<StudentDetailResponse> getStudentsDetails() {
        List<User> students = userRepository.findAll().stream()
                .filter(user -> user.getRoles().stream().anyMatch(role -> role == Role.ROLE_STUDENT))
                .toList();

        List<Attendance> allAttendance = attendanceRepository.findAllByStudentIn(students);
        Map<Long, List<Attendance>> attendanceByStudent = allAttendance.stream()
                .collect(Collectors.groupingBy(att -> att.getStudent().getId()));

        List<AssignmentSubmission> allSubmissions = submissionRepository.findAllByStudentIn(students);
        Map<Long, List<AssignmentSubmission>> submissionsByStudent = allSubmissions.stream()
                .collect(Collectors.groupingBy(sub -> sub.getStudent().getId()));

        return students.stream()
                .map(student -> {
                    List<AttendanceRecordResponse> log = attendanceByStudent.getOrDefault(student.getId(), List.of()).stream()
                            .map(att -> new AttendanceRecordResponse(att.getDate().toString(), att.getStatus()))
                            .toList();

                    List<Long> submittedAssignmentIds = submissionsByStudent.getOrDefault(student.getId(), List.of()).stream()
                            .map(sub -> sub.getAssignment().getId())
                            .toList();

                    boolean completedRecent = !submittedAssignmentIds.isEmpty();

                    String fullName = student.getFirstName() + " " + student.getLastName();
                    return new StudentDetailResponse(student.getId(), fullName, log, completedRecent, submittedAssignmentIds);
                })
                .toList();
    }

    @Override
    public List<SubmissionResponse> getSubmissionsForAssignment(Long assignmentId) {
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment not found"));

        return submissionRepository.findAllByAssignmentId(assignmentId).stream()
                .map(sub -> new SubmissionResponse(
                        sub.getId(),
                        sub.getStudent().getId(),
                        sub.getStudent().getFirstName() + " " + sub.getStudent().getLastName(),
                        sub.getContent(),
                        sub.getFileName(),
                        sub.getFileContent(),
                        sub.getSubmittedAt()
                ))
                .toList();
    }
}
