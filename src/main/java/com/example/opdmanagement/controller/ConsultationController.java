package com.example.opdmanagement.controller;

import com.example.opdmanagement.dto.ConsultationRequest;
import com.example.opdmanagement.dto.ConsultationResponse;
import com.example.opdmanagement.service.ConsultationService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/consultations")
public class ConsultationController {

    private final ConsultationService consultationService;

    public ConsultationController(ConsultationService consultationService) {
        this.consultationService = consultationService;
    }

    @PostMapping
    public ResponseEntity<ConsultationResponse> saveConsultation(
            @Valid @RequestBody ConsultationRequest request) {
        ConsultationResponse created = consultationService.saveConsultation(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<ConsultationResponse>> getConsultationsByPatientId(
            @PathVariable Long patientId) {
        return ResponseEntity.ok(consultationService.getCompletedConsultationsByPatientId(patientId));
    }
}
