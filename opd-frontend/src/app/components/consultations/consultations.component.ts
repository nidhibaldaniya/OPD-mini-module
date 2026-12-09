import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Appointment } from '../../models/appointment.model';
import { Consultation } from '../../models/consultation.model';
import { Patient } from '../../models/patient.model';
import { AppointmentService } from '../../services/appointment.service';
import { ConsultationService } from '../../services/consultation.service';
import { PatientService } from '../../services/patient.service';
import {
  extractBackendErrorMessage,
  nonBlankValidator
} from '../../utils/form-error.util';

@Component({
  selector: 'app-consultations',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './consultations.component.html',
  styleUrl: './consultations.component.css'
})
export class ConsultationsComponent implements OnInit {
  consultationForm: FormGroup;
  appointments: Appointment[] = [];
  patients: Patient[] = [];
  consultationHistory: Consultation[] = [];

  selectedAppointment: Appointment | null = null;
  selectedHistoryPatientId = '';

  loadingAppointments = false;
  loadingPatients = false;
  loadingHistory = false;
  submitting = false;

  successMessage = '';
  errorMessage = '';
  historyErrorMessage = '';

  constructor(
    private readonly fb: FormBuilder,
    private readonly appointmentService: AppointmentService,
    private readonly consultationService: ConsultationService,
    private readonly patientService: PatientService
  ) {
    this.consultationForm = this.fb.group({
      appointmentId: ['', [Validators.required]],
      bloodPressure: ['', [Validators.required, nonBlankValidator()]],
      temperature: [null, [Validators.required]],
      notes: ['', [Validators.required, nonBlankValidator()]]
    });
  }

  ngOnInit(): void {
    this.loadAppointments();
    this.loadPatients();
  }

  loadAppointments(): void {
    this.loadingAppointments = true;
    this.appointmentService.getAllAppointments().subscribe({
      next: (data) => {
        this.appointments = data;
        this.syncSelectedAppointment();
        this.loadingAppointments = false;
      },
      error: (err) => {
        this.errorMessage = extractBackendErrorMessage(err, 'Failed to load appointments.');
        this.loadingAppointments = false;
      }
    });
  }

  loadPatients(): void {
    this.loadingPatients = true;
    this.patientService.getAllPatients().subscribe({
      next: (data) => {
        this.patients = data;
        this.loadingPatients = false;
      },
      error: (err) => {
        this.historyErrorMessage = extractBackendErrorMessage(err, 'Failed to load patients.');
        this.loadingPatients = false;
      }
    });
  }

  onAppointmentSelectionChange(): void {
    this.syncSelectedAppointment();
    this.successMessage = '';
    this.errorMessage = '';
  }

  private syncSelectedAppointment(): void {
    const rawId = this.consultationForm.get('appointmentId')?.value;
    if (!rawId) {
      this.selectedAppointment = null;
      return;
    }
    const id = Number(rawId);
    this.selectedAppointment = this.appointments.find((apt) => apt.id === id) ?? null;
  }

  isSelectedAppointmentCompleted(): boolean {
    return this.selectedAppointment?.status === 'COMPLETED';
  }

  onCompleteConsultation(): void {
    if (this.consultationForm.invalid || this.submitting) {
      this.consultationForm.markAllAsTouched();
      return;
    }

    if (this.isSelectedAppointmentCompleted()) {
      this.errorMessage = 'A consultation has already been completed for this appointment.';
      return;
    }

    this.submitting = true;
    this.successMessage = '';
    this.errorMessage = '';

    const raw = this.consultationForm.value;
    const payload = {
      appointmentId: Number(raw.appointmentId),
      bloodPressure: String(raw.bloodPressure).trim(),
      temperature: Number(raw.temperature),
      notes: String(raw.notes).trim()
    };

    this.consultationService.saveConsultation(payload).subscribe({
      next: (saved) => {
        this.appointments = this.appointments.map((apt) =>
          apt.id === saved.appointmentId
            ? { ...apt, status: saved.appointmentStatus }
            : apt
        );
        this.syncSelectedAppointment();

        this.successMessage = `Consultation #${saved.id} saved. Appointment #${saved.appointmentId} status updated to ${saved.appointmentStatus}.`;
        this.consultationForm.patchValue({
          bloodPressure: '',
          temperature: null,
          notes: ''
        });
        this.consultationForm.markAsPristine();
        this.consultationForm.markAsUntouched();
        this.submitting = false;

        if (
          this.selectedHistoryPatientId &&
          Number(this.selectedHistoryPatientId) === saved.patientId
        ) {
          this.loadConsultationHistory(saved.patientId);
        }
      },
      error: (err) => {
        this.errorMessage = extractBackendErrorMessage(err, 'Failed to save consultation.');
        this.submitting = false;
      }
    });
  }

  onHistoryPatientChange(patientIdValue: string): void {
    this.selectedHistoryPatientId = patientIdValue;
    this.historyErrorMessage = '';

    if (!patientIdValue) {
      this.consultationHistory = [];
      return;
    }

    this.loadConsultationHistory(Number(patientIdValue));
  }

  private loadConsultationHistory(patientId: number): void {
    this.loadingHistory = true;
    this.consultationService.getConsultationsByPatient(patientId).subscribe({
      next: (data) => {
        this.consultationHistory = data;
        this.loadingHistory = false;
      },
      error: (err) => {
        this.historyErrorMessage = extractBackendErrorMessage(
          err,
          'Failed to load consultation history.'
        );
        this.consultationHistory = [];
        this.loadingHistory = false;
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.consultationForm.get(fieldName);
    return Boolean(control && control.invalid && (control.dirty || control.touched));
  }
}
