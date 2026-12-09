import { AppointmentStatus } from './appointment.model';

export interface Consultation {
  id: number;
  appointmentId: number;
  patientId: number;
  patientName: string;
  doctorName: string;
  appointmentStatus: AppointmentStatus;
  bloodPressure: string;
  temperature: number;
  notes: string;
  consultationDate: string;
}

export interface ConsultationRequest {
  appointmentId: number;
  bloodPressure: string;
  temperature: number;
  notes: string;
}
