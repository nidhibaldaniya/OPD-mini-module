package com.example.opdmanagement.service;

import com.example.opdmanagement.dto.AppointmentRequest;
import com.example.opdmanagement.dto.AppointmentResponse;
import com.example.opdmanagement.entity.Appointment;
import com.example.opdmanagement.entity.AppointmentStatus;
import com.example.opdmanagement.entity.Patient;
import com.example.opdmanagement.exception.BadRequestException;
import com.example.opdmanagement.exception.ResourceNotFoundException;
import com.example.opdmanagement.repository.AppointmentRepository;
import com.example.opdmanagement.repository.PatientRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            PatientRepository patientRepository) {
        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
    }

    @Transactional
    public AppointmentResponse bookAppointment(AppointmentRequest request) {
        if (request.getAppointmentDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Past appointment dates are not allowed");
        }

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Patient not found with id: " + request.getPatientId()));

        Appointment appointment = new Appointment(
                patient,
                request.getDoctorName().trim(),
                request.getAppointmentDate(),
                request.getAppointmentTime(),
                AppointmentStatus.BOOKED);

        Appointment savedAppointment = appointmentRepository.save(appointment);
        return toResponse(savedAppointment);
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getAllAppointments() {
        return appointmentRepository.findAllByOrderByAppointmentDateAscAppointmentTimeAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public AppointmentResponse getAppointmentById(Long id) {
        Appointment appointment = appointmentRepository.findWithPatientById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + id));
        return toResponse(appointment);
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getTodaysAppointments() {
        return appointmentRepository.findByAppointmentDateOrderByAppointmentTimeAsc(LocalDate.now())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private AppointmentResponse toResponse(Appointment appointment) {
        Patient patient = appointment.getPatient();
        return new AppointmentResponse(
                appointment.getId(),
                patient.getId(),
                patient.getName(),
                patient.getPhoneNumber(),
                appointment.getDoctorName(),
                appointment.getAppointmentDate(),
                appointment.getAppointmentTime(),
                appointment.getStatus());
    }
}
