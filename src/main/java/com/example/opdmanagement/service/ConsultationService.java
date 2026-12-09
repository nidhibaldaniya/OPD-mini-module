package com.example.opdmanagement.service;

import com.example.opdmanagement.dto.ConsultationRequest;
import com.example.opdmanagement.dto.ConsultationResponse;
import com.example.opdmanagement.entity.Appointment;
import com.example.opdmanagement.entity.AppointmentStatus;
import com.example.opdmanagement.entity.Consultation;
import com.example.opdmanagement.entity.Patient;
import com.example.opdmanagement.exception.DuplicateResourceException;
import com.example.opdmanagement.exception.ResourceNotFoundException;
import com.example.opdmanagement.repository.AppointmentRepository;
import com.example.opdmanagement.repository.ConsultationRepository;
import com.example.opdmanagement.repository.PatientRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ConsultationService {

    private final ConsultationRepository consultationRepository;
    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;

    public ConsultationService(
            ConsultationRepository consultationRepository,
            AppointmentRepository appointmentRepository,
            PatientRepository patientRepository) {
        this.consultationRepository = consultationRepository;
        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
    }

    @Transactional
    public ConsultationResponse saveConsultation(ConsultationRequest request) {
        Appointment appointment = appointmentRepository.findWithPatientById(request.getAppointmentId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Appointment not found with id: " + request.getAppointmentId()));

        if (appointment.getStatus() == AppointmentStatus.COMPLETED
                || consultationRepository.existsByAppointmentId(appointment.getId())) {
            throw new DuplicateResourceException(
                    "Consultation already completed for appointment id: " + appointment.getId());
        }

        Consultation consultation = new Consultation(
                appointment,
                request.getBloodPressure().trim(),
                request.getTemperature(),
                request.getNotes().trim(),
                LocalDateTime.now());

        Consultation savedConsultation = consultationRepository.save(consultation);

        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointmentRepository.save(appointment);

        return toResponse(savedConsultation);
    }

    @Transactional(readOnly = true)
    public List<ConsultationResponse> getCompletedConsultationsByPatientId(Long patientId) {
        if (!patientRepository.existsById(patientId)) {
            throw new ResourceNotFoundException("Patient not found with id: " + patientId);
        }

        return consultationRepository
                .findByAppointmentPatientIdAndAppointmentStatusOrderByConsultationDateDesc(
                        patientId,
                        AppointmentStatus.COMPLETED)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private ConsultationResponse toResponse(Consultation consultation) {
        Appointment appointment = consultation.getAppointment();
        Patient patient = appointment.getPatient();
        return new ConsultationResponse(
                consultation.getId(),
                appointment.getId(),
                patient.getId(),
                patient.getName(),
                appointment.getDoctorName(),
                appointment.getStatus(),
                consultation.getBloodPressure(),
                consultation.getTemperature(),
                consultation.getNotes(),
                consultation.getConsultationDate());
    }
}
