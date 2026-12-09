package com.example.opdmanagement.service;

import com.example.opdmanagement.dto.PatientRequest;
import com.example.opdmanagement.dto.PatientResponse;
import com.example.opdmanagement.entity.Patient;
import com.example.opdmanagement.exception.BadRequestException;
import com.example.opdmanagement.exception.ResourceNotFoundException;
import com.example.opdmanagement.repository.PatientRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    @Transactional
    public PatientResponse registerPatient(PatientRequest request) {
        Patient patient = new Patient(
                request.getName().trim(),
                request.getGender().trim(),
                request.getAge(),
                request.getPhoneNumber().trim());

        Patient savedPatient = patientRepository.save(patient);
        return toResponse(savedPatient);
    }

    @Transactional(readOnly = true)
    public List<PatientResponse> getAllPatients() {
        return patientRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PatientResponse getPatientById(Long id) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + id));
        return toResponse(patient);
    }

    @Transactional(readOnly = true)
    public List<PatientResponse> searchPatients(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            throw new BadRequestException("Search keyword must not be empty");
        }
        String trimmedKeyword = keyword.trim();
        return patientRepository
                .findByNameContainingIgnoreCaseOrPhoneNumberContaining(trimmedKeyword, trimmedKeyword)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private PatientResponse toResponse(Patient patient) {
        return new PatientResponse(
                patient.getId(),
                patient.getName(),
                patient.getGender(),
                patient.getAge(),
                patient.getPhoneNumber());
    }
}
