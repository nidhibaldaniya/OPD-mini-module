import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Patient } from '../../models/patient.model';
import { PatientService } from '../../services/patient.service';
import {
  extractBackendErrorMessage,
  nonBlankValidator
} from '../../utils/form-error.util';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './patients.component.html',
  styleUrl: './patients.component.css'
})
export class PatientsComponent implements OnInit {
  patientForm: FormGroup;
  patients: Patient[] = [];
  searchKeyword = '';

  loading = false;
  submitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private readonly fb: FormBuilder,
    private readonly patientService: PatientService
  ) {
    this.patientForm = this.fb.group({
      name: ['', [Validators.required, nonBlankValidator()]],
      gender: ['', [Validators.required]],
      age: [null, [Validators.required, Validators.min(1)]],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]]
    });
  }

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.loading = true;
    this.errorMessage = '';
    this.patientService.getAllPatients().subscribe({
      next: (data) => {
        this.patients = data;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = extractBackendErrorMessage(err, 'Failed to load patients.');
        this.loading = false;
      }
    });
  }

  onAddPatient(): void {
    if (this.patientForm.invalid || this.submitting) {
      this.patientForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.successMessage = '';
    this.errorMessage = '';

    const raw = this.patientForm.value;
    const payload = {
      name: String(raw.name).trim(),
      gender: String(raw.gender).trim(),
      age: Number(raw.age),
      phoneNumber: String(raw.phoneNumber).trim()
    };

    this.patientService.registerPatient(payload).subscribe({
      next: (created) => {
        this.successMessage = `Patient "${created.name}" registered successfully (ID: ${created.id}).`;
        this.patientForm.reset({ name: '', gender: '', age: null, phoneNumber: '' });
        this.searchKeyword = '';
        this.submitting = false;
        this.loadPatients();
      },
      error: (err) => {
        this.errorMessage = extractBackendErrorMessage(err, 'Failed to register patient.');
        this.submitting = false;
      }
    });
  }

  onSearch(): void {
    const trimmed = this.searchKeyword.trim();
    this.successMessage = '';
    this.errorMessage = '';

    if (!trimmed) {
      this.loadPatients();
      return;
    }

    this.loading = true;
    this.patientService.searchPatients(trimmed).subscribe({
      next: (data) => {
        this.patients = data;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = extractBackendErrorMessage(err, 'Failed to search patients.');
        this.loading = false;
      }
    });
  }

  onResetSearch(): void {
    this.searchKeyword = '';
    this.errorMessage = '';
    this.loadPatients();
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.patientForm.get(fieldName);
    return Boolean(control && control.invalid && (control.dirty || control.touched));
  }
}
