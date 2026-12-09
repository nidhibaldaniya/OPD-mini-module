import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { PatientsComponent } from './patients/patients.component';
import { AppointmentsComponent } from './appointments/appointments.component';
import { ConsultationsComponent } from './consultations/consultations.component';
import { PatientService } from '../services/patient.service';
import { AppointmentService } from '../services/appointment.service';
import { ConsultationService } from '../services/consultation.service';
import { Appointment } from '../models/appointment.model';
import { Patient } from '../models/patient.model';
import { getTodayIsoDate } from '../utils/form-error.util';

describe('OPD Frontend Components', () => {
  const samplePatients: Patient[] = [
    { id: 1, name: 'Rahul Sharma', gender: 'Male', age: 28, phoneNumber: '9876543210' }
  ];

  const sampleAppointments: Appointment[] = [
    {
      id: 10,
      patientId: 1,
      patientName: 'Rahul Sharma',
      patientPhoneNumber: '9876543210',
      doctorName: 'Dr. Ananya Mehta',
      appointmentDate: getTodayIsoDate(),
      appointmentTime: '10:30:00',
      status: 'BOOKED'
    }
  ];

  it('PatientsComponent loads, validates, registers, and searches patients', () => {
    const patientServiceSpy = jasmine.createSpyObj<PatientService>('PatientService', [
      'getAllPatients',
      'registerPatient',
      'searchPatients'
    ]);
    patientServiceSpy.getAllPatients.and.returnValue(of(samplePatients));
    patientServiceSpy.registerPatient.and.returnValue(of(samplePatients[0]));
    patientServiceSpy.searchPatients.and.returnValue(of(samplePatients));

    TestBed.configureTestingModule({
      imports: [PatientsComponent],
      providers: [{ provide: PatientService, useValue: patientServiceSpy }]
    });

    const fixture = TestBed.createComponent(PatientsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.patients.length).toBe(1);

    component.patientForm.setValue({
      name: 'Rahul Sharma',
      gender: 'Male',
      age: 28,
      phoneNumber: '12345'
    });
    expect(component.patientForm.invalid).toBeTrue();

    component.patientForm.patchValue({ phoneNumber: '9876543210' });
    expect(component.patientForm.valid).toBeTrue();

    component.onAddPatient();
    expect(patientServiceSpy.registerPatient).toHaveBeenCalled();

    component.searchKeyword = 'rahul';
    component.onSearch();
    expect(patientServiceSpy.searchPatients).toHaveBeenCalledWith('rahul');
  });

  it('AppointmentsComponent loads patients/today appointments and blocks past dates', () => {
    const patientServiceSpy = jasmine.createSpyObj<PatientService>('PatientService', [
      'getAllPatients'
    ]);
    const appointmentServiceSpy = jasmine.createSpyObj<AppointmentService>(
      'AppointmentService',
      ['getTodayAppointments', 'getAllAppointments', 'bookAppointment']
    );

    patientServiceSpy.getAllPatients.and.returnValue(of(samplePatients));
    appointmentServiceSpy.getTodayAppointments.and.returnValue(of(sampleAppointments));
    appointmentServiceSpy.bookAppointment.and.returnValue(of(sampleAppointments[0]));

    TestBed.configureTestingModule({
      imports: [AppointmentsComponent],
      providers: [
        { provide: PatientService, useValue: patientServiceSpy },
        { provide: AppointmentService, useValue: appointmentServiceSpy }
      ]
    });

    const fixture = TestBed.createComponent(AppointmentsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.patients.length).toBe(1);
    expect(component.appointments.length).toBe(1);

    component.appointmentForm.setValue({
      patientId: '1',
      doctorName: 'Dr. Ananya Mehta',
      appointmentDate: '2020-01-01',
      appointmentTime: '10:30'
    });
    expect(component.appointmentForm.invalid).toBeTrue();

    component.appointmentForm.patchValue({ appointmentDate: getTodayIsoDate() });
    expect(component.appointmentForm.valid).toBeTrue();

    component.onBookAppointment();
    expect(appointmentServiceSpy.bookAppointment).toHaveBeenCalled();
  });

  it('ConsultationsComponent auto-fills patient/doctor, saves consultation, updates status, and loads history', () => {
    const patientServiceSpy = jasmine.createSpyObj<PatientService>('PatientService', [
      'getAllPatients'
    ]);
    const appointmentServiceSpy = jasmine.createSpyObj<AppointmentService>(
      'AppointmentService',
      ['getAllAppointments']
    );
    const consultationServiceSpy = jasmine.createSpyObj<ConsultationService>(
      'ConsultationService',
      ['saveConsultation', 'getConsultationsByPatient']
    );

    patientServiceSpy.getAllPatients.and.returnValue(of(samplePatients));
    appointmentServiceSpy.getAllAppointments.and.returnValue(
      of(sampleAppointments.map((a) => ({ ...a })))
    );
    consultationServiceSpy.saveConsultation.and.returnValue(
      of({
        id: 100,
        appointmentId: 10,
        patientId: 1,
        patientName: 'Rahul Sharma',
        doctorName: 'Dr. Ananya Mehta',
        appointmentStatus: 'COMPLETED',
        bloodPressure: '120/80',
        temperature: 98.6,
        notes: 'Rest for 3 days',
        consultationDate: '2026-12-09T14:30:00'
      })
    );
    consultationServiceSpy.getConsultationsByPatient.and.returnValue(
      of([
        {
          id: 100,
          appointmentId: 10,
          patientId: 1,
          patientName: 'Rahul Sharma',
          doctorName: 'Dr. Ananya Mehta',
          appointmentStatus: 'COMPLETED',
          bloodPressure: '120/80',
          temperature: 98.6,
          notes: 'Rest for 3 days',
          consultationDate: '2026-12-09T14:30:00'
        }
      ])
    );

    TestBed.configureTestingModule({
      imports: [ConsultationsComponent],
      providers: [
        { provide: PatientService, useValue: patientServiceSpy },
        { provide: AppointmentService, useValue: appointmentServiceSpy },
        { provide: ConsultationService, useValue: consultationServiceSpy }
      ]
    });

    const fixture = TestBed.createComponent(ConsultationsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.consultationForm.patchValue({ appointmentId: '10' });
    component.onAppointmentSelectionChange();

    expect(component.selectedAppointment?.patientName).toBe('Rahul Sharma');
    expect(component.selectedAppointment?.doctorName).toBe('Dr. Ananya Mehta');
    expect(component.isSelectedAppointmentCompleted()).toBeFalse();

    component.consultationForm.patchValue({
      bloodPressure: '120/80',
      temperature: 98.6,
      notes: 'Rest for 3 days'
    });
    component.onCompleteConsultation();

    expect(consultationServiceSpy.saveConsultation).toHaveBeenCalled();
    expect(component.appointments[0].status).toBe('COMPLETED');
    expect(component.isSelectedAppointmentCompleted()).toBeTrue();

    component.onHistoryPatientChange('1');
    expect(consultationServiceSpy.getConsultationsByPatient).toHaveBeenCalledWith(1);
    expect(component.consultationHistory.length).toBe(1);
  });
});
