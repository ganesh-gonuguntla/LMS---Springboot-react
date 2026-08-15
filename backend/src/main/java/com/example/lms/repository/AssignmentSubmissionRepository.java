package com.example.lms.repository;

import com.example.lms.entity.AssignmentSubmission;
import com.example.lms.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AssignmentSubmissionRepository extends JpaRepository<AssignmentSubmission, Long> {
    boolean existsByAssignmentIdAndStudentId(Long assignmentId, Long studentId);
    List<AssignmentSubmission> findAllByStudentIn(List<User> students);
    List<AssignmentSubmission> findAllByAssignmentId(Long assignmentId);
}
