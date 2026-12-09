import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Appointment } from '../../models/appointment.model';
import { Patient } from '../../models/patient.model';
import { AppointmentService } from '../../services/appointment.service';
import { PatientService } from '../../services/patient.service';
import {
  extractBackendErrorMessage,
  getTodayIsoDate,
  nonBlankValidator,
  notPastDateValidator
} from '../../utils/form-error.util';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './appointments.component.html',
  styleUrl: './appointments.component.css'
})
export class AppointmentsComponent implements OnInit {
  appointmentForm: FormGroup;
  patients: Patient[] = [];
  appointments: Appointment[] = [];

  readonly todayDate = getTodayIsoDate();
  viewMode: 'today' | 'all' = 'today';

  loadingPatients = false;
  loadingAppointments = false;
  submitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private readonly fb: FormBuilder,
    private readonly appointmentService: AppointmentService,
    private readonly patientService: PatientService
  ) {
    this.appointmentForm = this.fb.group({
      patientId: ['', [Validators.required]],
      doctorName: ['', [Validators.required, nonBlankValidator()]],
      appointmentDate: [this.todayDate, [Validators.required, notPastDateValidator()]],
      appointmentTime: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadPatients();
    this.loadAppointments();
  }

  loadPatients(): void {
    this.loadingPatients = true;
    this.patientService.getAllPatients().subscribe({
      next: (data) => {
        this.patients = data;
        this.loadingPatients = false;
      },
      error: (err) => {
        this.errorMessage = extractBackendErrorMessage(err, 'Failed to load patients.');
        this.loadingPatients = false;
      }
    });
  }

  loadAppointments(): void {
    this.loadingAppointments = true;
    const request$ =
      this.viewMode === 'today'
        ? this.appointmentService.getTodayAppointments()
        : this.appointmentService.getAllAppointments();

    request$.subscribe({
      next: (data) => {
        this.appointments = data;
        this.loadingAppointments = false;
      },
      error: (err) => {
        this.errorMessage = extractBackendErrorMessage(err, 'Failed to load appointments.');
        this.loadingAppointments = false;
      }
    });
  }

  setViewMode(mode: 'today' | 'all'): void {
    this.viewMode = mode;
    this.errorMessage = '';
    this.loadAppointments();
  }

  onBookAppointment(): void {
    if (this.appointmentForm.invalid || this.submitting) {
      this.appointmentForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.successMessage = '';
    this.errorMessage = '';

    const raw = this.appointmentForm.value;
    const rawTime = String(raw.appointmentTime);
    const normalizedTime = rawTime.length === 5 ? `${rawTime}:00` : rawTime;

    const payload = {
      patientId: Number(raw.patientId),
      doctorName: String(raw.doctorName).trim(),
      appointmentDate: String(raw.appointmentDate),
      appointmentTime: normalizedTime
    };

    this.appointmentService.bookAppointment(payload).subscribe({
      next: (created) => {
        this.successMessage = `Appointment #${created.id} booked for ${created.patientName} on ${created.appointmentDate} at ${created.appointmentTime}.`;
        this.appointmentForm.reset({
          patientId: '',
          doctorName: '',
          appointmentDate: this.todayDate,
          appointmentTime: ''
        });
        this.submitting = false;
        this.loadAppointments();
      },
      error: (err) => {
        this.errorMessage = extractBackendErrorMessage(err, 'Failed to book appointment.');
        this.submitting = false;
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.appointmentForm.get(fieldName);
    return Boolean(control && control.invalid && (control.dirty || control.touched));
  }
}
