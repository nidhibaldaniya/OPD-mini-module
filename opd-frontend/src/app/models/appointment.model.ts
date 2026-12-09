export type AppointmentStatus = 'BOOKED' | 'COMPLETED';

export interface Appointment {
  id: number;
  patientId: number;
  patientName: string;
  patientPhoneNumber: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  status: AppointmentStatus;
}

export interface AppointmentRequest {
  patientId: number;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
}
