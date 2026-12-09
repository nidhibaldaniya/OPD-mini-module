package com.example.opdmanagement.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.opdmanagement.dto.AppointmentResponse;
import com.example.opdmanagement.dto.ConsultationResponse;
import com.example.opdmanagement.dto.PatientResponse;
import com.example.opdmanagement.entity.AppointmentStatus;
import com.example.opdmanagement.exception.BadRequestException;
import com.example.opdmanagement.exception.DuplicateResourceException;
import com.example.opdmanagement.exception.ResourceNotFoundException;
import com.example.opdmanagement.service.AppointmentService;
import com.example.opdmanagement.service.ConsultationService;
import com.example.opdmanagement.service.PatientService;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest({
    PatientController.class,
    AppointmentController.class,
    ConsultationController.class
})
class OpdControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PatientService patientService;

    @MockitoBean
    private AppointmentService appointmentService;

    @MockitoBean
    private ConsultationService consultationService;

    @Test
    void registerPatientReturnsCreated() throws Exception {
        PatientResponse response = new PatientResponse(1L, "Rahul Sharma", "Male", 28, "9876543210");
        when(patientService.registerPatient(any())).thenReturn(response);

        String payload = """
                {
                  "name": "Rahul Sharma",
                  "gender": "Male",
                  "age": 28,
                  "phoneNumber": "9876543210"
                }
                """;

        mockMvc.perform(post("/api/patients")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Rahul Sharma"));
    }

    @Test
    void registerPatientValidationFailureReturnsBadRequest() throws Exception {
        String invalidPayload = """
                {
                  "name": "",
                  "gender": "",
                  "age": 0,
                  "phoneNumber": "12345"
                }
                """;

        mockMvc.perform(post("/api/patients")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.errors.name").exists())
                .andExpect(jsonPath("$.errors.gender").exists())
                .andExpect(jsonPath("$.errors.age").exists())
                .andExpect(jsonPath("$.errors.phoneNumber").exists());
    }

    @Test
    void getPatientNotFoundReturns404() throws Exception {
        when(patientService.getPatientById(99L))
                .thenThrow(new ResourceNotFoundException("Patient not found with id: 99"));

        mockMvc.perform(get("/api/patients/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Patient not found with id: 99"));
    }

    @Test
    void searchPatientsReturnsMatches() throws Exception {
        when(patientService.searchPatients("rahul"))
                .thenReturn(List.of(new PatientResponse(1L, "Rahul Sharma", "Male", 28, "9876543210")));

        mockMvc.perform(get("/api/patients/search").param("keyword", "rahul"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Rahul Sharma"));
    }

    @Test
    void bookAppointmentRejectsPastDate() throws Exception {
        String pastDate = LocalDate.now().minusDays(1).toString();
        String payload = """
                {
                  "patientId": 1,
                  "doctorName": "Dr. Mehta",
                  "appointmentDate": "%s",
                  "appointmentTime": "10:30:00"
                }
                """.formatted(pastDate);

        mockMvc.perform(post("/api/appointments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.appointmentDate").value("Past appointment dates are not allowed"));
    }

    @Test
    void getTodaysAppointmentsReturnsOk() throws Exception {
        AppointmentResponse response = new AppointmentResponse(
                10L,
                1L,
                "Rahul Sharma",
                "9876543210",
                "Dr. Mehta",
                LocalDate.now(),
                LocalTime.of(10, 30),
                AppointmentStatus.BOOKED);

        when(appointmentService.getTodaysAppointments()).thenReturn(List.of(response));

        mockMvc.perform(get("/api/appointments/today"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].status").value("BOOKED"));
    }

    @Test
    void saveConsultationReturnsCreated() throws Exception {
        ConsultationResponse response = new ConsultationResponse(
                100L,
                10L,
                1L,
                "Rahul Sharma",
                "Dr. Mehta",
                AppointmentStatus.COMPLETED,
                "120/80",
                98.6,
                "Mild viral fever",
                LocalDateTime.now());

        when(consultationService.saveConsultation(any())).thenReturn(response);

        String payload = """
                {
                  "appointmentId": 10,
                  "bloodPressure": "120/80",
                  "temperature": 98.6,
                  "notes": "Mild viral fever"
                }
                """;

        mockMvc.perform(post("/api/consultations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.appointmentStatus").value("COMPLETED"));
    }

    @Test
    void duplicateConsultationReturnsConflict() throws Exception {
        when(consultationService.saveConsultation(any()))
                .thenThrow(new DuplicateResourceException("Consultation already completed for appointment id: 10"));

        String payload = """
                {
                  "appointmentId": 10,
                  "bloodPressure": "120/80",
                  "temperature": 98.6,
                  "notes": "Duplicate attempt"
                }
                """;

        mockMvc.perform(post("/api/consultations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Consultation already completed for appointment id: 10"));
    }

    @Test
    void searchWithBlankKeywordReturnsBadRequest() throws Exception {
        when(patientService.searchPatients(" "))
                .thenThrow(new BadRequestException("Search keyword must not be empty"));

        mockMvc.perform(get("/api/patients/search").param("keyword", " "))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Search keyword must not be empty"));
    }
}
