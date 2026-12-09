import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { PatientService } from './patient.service';
import { AppointmentService } from './appointment.service';
import { ConsultationService } from './consultation.service';

describe('OPD Frontend Services', () => {
  let httpMock: HttpTestingController;
  let patientService: PatientService;
  let appointmentService: AppointmentService;
  let consultationService: ConsultationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        PatientService,
        AppointmentService,
        ConsultationService
      ]
    });

    httpMock = TestBed.inject(HttpTestingController);
    patientService = TestBed.inject(PatientService);
    appointmentService = TestBed.inject(AppointmentService);
    consultationService = TestBed.inject(ConsultationService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('PatientService calls POST /api/patients and GET /api/patients/search', () => {
    const payload = {
      name: 'Rahul Sharma',
      gender: 'Male',
      age: 28,
      phoneNumber: '9876543210'
    };

    patientService.registerPatient(payload).subscribe((res) => {
      expect(res.id).toBe(1);
    });

    const postReq = httpMock.expectOne('/api/patients');
    expect(postReq.request.method).toBe('POST');
    expect(postReq.request.body).toEqual(payload);
    postReq.flush({ id: 1, ...payload });

    patientService.searchPatients('rahul').subscribe((res) => {
      expect(res.length).toBe(1);
    });

    const searchReq = httpMock.expectOne('/api/patients/search?keyword=rahul');
    expect(searchReq.request.method).toBe('GET');
    searchReq.flush([{ id: 1, ...payload }]);
  });

  it('AppointmentService calls POST /api/appointments and GET /api/appointments/today', () => {
    const payload = {
      patientId: 1,
      doctorName: 'Dr. Mehta',
      appointmentDate: '2026-12-10',
      appointmentTime: '10:30:00'
    };

    appointmentService.bookAppointment(payload).subscribe((res) => {
      expect(res.status).toBe('BOOKED');
    });

    const postReq = httpMock.expectOne('/api/appointments');
    expect(postReq.request.method).toBe('POST');
    postReq.flush({
      id: 10,
      patientId: 1,
      patientName: 'Rahul Sharma',
      patientPhoneNumber: '9876543210',
      doctorName: 'Dr. Mehta',
      appointmentDate: '2026-12-10',
      appointmentTime: '10:30:00',
      status: 'BOOKED'
    });

    appointmentService.getTodayAppointments().subscribe((res) => {
      expect(res.length).toBe(1);
    });

    const todayReq = httpMock.expectOne('/api/appointments/today');
    expect(todayReq.request.method).toBe('GET');
    todayReq.flush([
      {
        id: 10,
        patientId: 1,
        patientName: 'Rahul Sharma',
        patientPhoneNumber: '9876543210',
        doctorName: 'Dr. Mehta',
        appointmentDate: '2026-12-10',
        appointmentTime: '10:30:00',
        status: 'BOOKED'
      }
    ]);
  });

  it('ConsultationService calls POST /api/consultations and GET /api/consultations/patient/{id}', () => {
    const payload = {
      appointmentId: 10,
      bloodPressure: '120/80',
      temperature: 98.6,
      notes: 'Mild fever'
    };

    consultationService.saveConsultation(payload).subscribe((res) => {
      expect(res.appointmentStatus).toBe('COMPLETED');
    });

    const postReq = httpMock.expectOne('/api/consultations');
    expect(postReq.request.method).toBe('POST');
    postReq.flush({
      id: 100,
      appointmentId: 10,
      patientId: 1,
      patientName: 'Rahul Sharma',
      doctorName: 'Dr. Mehta',
      appointmentStatus: 'COMPLETED',
      bloodPressure: '120/80',
      temperature: 98.6,
      notes: 'Mild fever',
      consultationDate: '2026-12-09T14:30:00'
    });

    consultationService.getConsultationsByPatient(1).subscribe((res) => {
      expect(res.length).toBe(1);
    });

    const historyReq = httpMock.expectOne('/api/consultations/patient/1');
    expect(historyReq.request.method).toBe('GET');
    historyReq.flush([
      {
        id: 100,
        appointmentId: 10,
        patientId: 1,
        patientName: 'Rahul Sharma',
        doctorName: 'Dr. Mehta',
        appointmentStatus: 'COMPLETED',
        bloodPressure: '120/80',
        temperature: 98.6,
        notes: 'Mild fever',
        consultationDate: '2026-12-09T14:30:00'
      }
    ]);
  });
});
