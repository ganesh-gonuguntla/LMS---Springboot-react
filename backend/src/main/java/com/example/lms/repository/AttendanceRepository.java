package com.example.lms.repository;

import com.example.lms.entity.Attendance;
import com.example.lms.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    Optional<Attendance> findByStudentAndDate(User student, LocalDate date);
    List<Attendance> findAllByDate(LocalDate date);
    List<Attendance> findAllByStudentIn(List<User> students);
}
