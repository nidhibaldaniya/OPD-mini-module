package com.example.opdmanagement.repository;

import com.example.opdmanagement.entity.Appointment;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    @EntityGraph(attributePaths = {"patient"})
    List<Appointment> findAllByOrderByAppointmentDateAscAppointmentTimeAsc();

    @EntityGraph(attributePaths = {"patient"})
    Optional<Appointment> findWithPatientById(Long id);

    @EntityGraph(attributePaths = {"patient"})
    List<Appointment> findByAppointmentDateOrderByAppointmentTimeAsc(LocalDate appointmentDate);
}
