package com.example.opdmanagement.dto;

import com.example.opdmanagement.entity.AppointmentStatus;
import java.time.LocalDateTime;

public class ConsultationResponse {

    private Long id;
    private Long appointmentId;
    private Long patientId;
    private String patientName;
    private String doctorName;
    private AppointmentStatus appointmentStatus;
    private String bloodPressure;
    private Double temperature;
    private String notes;
    private LocalDateTime consultationDate;

    public ConsultationResponse() {
    }

    public ConsultationResponse(
            Long id,
            Long appointmentId,
            Long patientId,
            String patientName,
            String doctorName,
            AppointmentStatus appointmentStatus,
            String bloodPressure,
            Double temperature,
            String notes,
            LocalDateTime consultationDate) {
        this.id = id;
        this.appointmentId = appointmentId;
        this.patientId = patientId;
        this.patientName = patientName;
        this.doctorName = doctorName;
        this.appointmentStatus = appointmentStatus;
        this.bloodPressure = bloodPressure;
        this.temperature = temperature;
        this.notes = notes;
        this.consultationDate = consultationDate;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getAppointmentId() {
        return appointmentId;
    }

    public void setAppointmentId(Long appointmentId) {
        this.appointmentId = appointmentId;
    }

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public String getPatientName() {
        return patientName;
    }

    public void setPatientName(String patientName) {
        this.patientName = patientName;
    }

    public String getDoctorName() {
        return doctorName;
    }

    public void setDoctorName(String doctorName) {
        this.doctorName = doctorName;
    }

    public AppointmentStatus getAppointmentStatus() {
        return appointmentStatus;
    }

    public void setAppointmentStatus(AppointmentStatus appointmentStatus) {
        this.appointmentStatus = appointmentStatus;
    }

    public String getBloodPressure() {
        return bloodPressure;
    }

    public void setBloodPressure(String bloodPressure) {
        this.bloodPressure = bloodPressure;
    }

    public Double getTemperature() {
        return temperature;
    }

    public void setTemperature(Double temperature) {
        this.temperature = temperature;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public LocalDateTime getConsultationDate() {
        return consultationDate;
    }

    public void setConsultationDate(LocalDateTime consultationDate) {
        this.consultationDate = consultationDate;
    }
}
