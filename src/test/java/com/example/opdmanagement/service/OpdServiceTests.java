package com.example.opdmanagement.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.opdmanagement.dto.AppointmentRequest;
import com.example.opdmanagement.dto.AppointmentResponse;
import com.example.opdmanagement.dto.ConsultationRequest;
import com.example.opdmanagement.dto.ConsultationResponse;
import com.example.opdmanagement.dto.PatientRequest;
import com.example.opdmanagement.dto.PatientResponse;
import com.example.opdmanagement.entity.Appointment;
import com.example.opdmanagement.entity.AppointmentStatus;
import com.example.opdmanagement.entity.Consultation;
import com.example.opdmanagement.entity.Patient;
import com.example.opdmanagement.exception.BadRequestException;
import com.example.opdmanagement.exception.DuplicateResourceException;
import com.example.opdmanagement.exception.ResourceNotFoundException;
import com.example.opdmanagement.repository.AppointmentRepository;
import com.example.opdmanagement.repository.ConsultationRepository;
import com.example.opdmanagement.repository.PatientRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class OpdServiceTests {

    @Mock
    private PatientRepository patientRepository;

    @Mock
    private AppointmentRepository appointmentRepository;

    @Mock
    private ConsultationRepository consultationRepository;

    @InjectMocks
    private PatientService patientService;

    @InjectMocks
    private AppointmentService appointmentService;

    @InjectMocks
    private ConsultationService consultationService;

    @Test
    void registerPatientSavesAndReturnsDto() {
        PatientRequest request = new PatientRequest("Rahul Sharma", "Male", 28, "9876543210");
        Patient saved = new Patient("Rahul Sharma", "Male", 28, "9876543210");
        saved.setId(1L);

        when(patientRepository.save(any(Patient.class))).thenReturn(saved);

        PatientResponse response = patientService.registerPatient(request);

        assertEquals(1L, response.getId());
        assertEquals("Rahul Sharma", response.getName());
        assertEquals("9876543210", response.getPhoneNumber());
    }

    @Test
    void searchPatientsRejectsBlankKeyword() {
        assertThrows(BadRequestException.class, () -> patientService.searchPatients("   "));
    }

    @Test
    void bookAppointmentSetsStatusToBooked() {
        Patient patient = new Patient("Rahul Sharma", "Male", 28, "9876543210");
        patient.setId(1L);

        LocalDate today = LocalDate.now();
        LocalTime time = LocalTime.of(10, 30);
        AppointmentRequest request = new AppointmentRequest(1L, "Dr. Mehta", today, time);

        Appointment saved = new Appointment(patient, "Dr. Mehta", today, time, AppointmentStatus.BOOKED);
        saved.setId(10L);

        when(patientRepository.findById(1L)).thenReturn(Optional.of(patient));
        when(appointmentRepository.save(any(Appointment.class))).thenReturn(saved);

        AppointmentResponse response = appointmentService.bookAppointment(request);

        assertEquals(10L, response.getId());
        assertEquals(AppointmentStatus.BOOKED, response.getStatus());
        assertEquals(1L, response.getPatientId());
    }

    @Test
    void bookAppointmentRejectsPastDate() {
        AppointmentRequest request = new AppointmentRequest(
                1L,
                "Dr. Mehta",
                LocalDate.now().minusDays(1),
                LocalTime.of(10, 0));

        assertThrows(BadRequestException.class, () -> appointmentService.bookAppointment(request));
        verify(appointmentRepository, never()).save(any());
    }

    @Test
    void bookAppointmentThrowsWhenPatientMissing() {
        AppointmentRequest request = new AppointmentRequest(
                99L,
                "Dr. Mehta",
                LocalDate.now().plusDays(1),
                LocalTime.of(10, 0));

        when(patientRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> appointmentService.bookAppointment(request));
    }

    @Test
    void saveConsultationMarksAppointmentCompleted() {
        Patient patient = new Patient("Rahul Sharma", "Male", 28, "9876543210");
        patient.setId(1L);

        Appointment appointment = new Appointment(
                patient,
                "Dr. Mehta",
                LocalDate.now(),
                LocalTime.of(11, 0),
                AppointmentStatus.BOOKED);
        appointment.setId(10L);

        Consultation savedConsultation = new Consultation(
                appointment,
                "120/80",
                98.6,
                "Mild viral fever",
                LocalDateTime.now());
        savedConsultation.setId(100L);

        when(appointmentRepository.findWithPatientById(10L)).thenReturn(Optional.of(appointment));
        when(consultationRepository.existsByAppointmentId(10L)).thenReturn(false);
        when(consultationRepository.save(any(Consultation.class))).thenReturn(savedConsultation);
        when(appointmentRepository.save(any(Appointment.class))).thenReturn(appointment);

        ConsultationResponse response = consultationService.saveConsultation(
                new ConsultationRequest(10L, "120/80", 98.6, "Mild viral fever"));

        assertEquals(100L, response.getId());
        assertEquals(AppointmentStatus.COMPLETED, appointment.getStatus());
        assertEquals(AppointmentStatus.COMPLETED, response.getAppointmentStatus());
        verify(appointmentRepository).save(appointment);
    }

    @Test
    void saveConsultationRejectsDuplicateForCompletedAppointment() {
        Patient patient = new Patient("Rahul Sharma", "Male", 28, "9876543210");
        patient.setId(1L);

        Appointment completed = new Appointment(
                patient,
                "Dr. Mehta",
                LocalDate.now(),
                LocalTime.of(11, 0),
                AppointmentStatus.COMPLETED);
        completed.setId(10L);

        when(appointmentRepository.findWithPatientById(10L)).thenReturn(Optional.of(completed));

        assertThrows(
                DuplicateResourceException.class,
                () -> consultationService.saveConsultation(
                        new ConsultationRequest(10L, "120/80", 98.6, "Follow-up")));
        verify(consultationRepository, never()).save(any());
    }

    @Test
    void getCompletedConsultationsByPatientIdReturnsHistory() {
        Patient patient = new Patient("Rahul Sharma", "Male", 28, "9876543210");
        patient.setId(1L);

        Appointment completed = new Appointment(
                patient,
                "Dr. Mehta",
                LocalDate.now(),
                LocalTime.of(11, 0),
                AppointmentStatus.COMPLETED);
        completed.setId(10L);

        Consultation consultation = new Consultation(
                completed,
                "120/80",
                98.4,
                "Prescribed rest",
                LocalDateTime.now());
        consultation.setId(100L);

        when(patientRepository.existsById(1L)).thenReturn(true);
        when(consultationRepository.findByAppointmentPatientIdAndAppointmentStatusOrderByConsultationDateDesc(
                1L,
                AppointmentStatus.COMPLETED))
                .thenReturn(List.of(consultation));

        List<ConsultationResponse> history = consultationService.getCompletedConsultationsByPatientId(1L);

        assertEquals(1, history.size());
        assertEquals(100L, history.get(0).getId());
        assertEquals("Prescribed rest", history.get(0).getNotes());
    }
}
