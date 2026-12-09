package com.example.opdmanagement.repository;

import com.example.opdmanagement.entity.AppointmentStatus;
import com.example.opdmanagement.entity.Consultation;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ConsultationRepository extends JpaRepository<Consultation, Long> {

    boolean existsByAppointmentId(Long appointmentId);

    @EntityGraph(attributePaths = {"appointment", "appointment.patient"})
    List<Consultation> findByAppointmentPatientIdAndAppointmentStatusOrderByConsultationDateDesc(
            Long patientId,
            AppointmentStatus status);
}
