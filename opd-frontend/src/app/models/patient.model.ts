export interface Patient {
  id: number;
  name: string;
  gender: string;
  age: number;
  phoneNumber: string;
}

export interface PatientRequest {
  name: string;
  gender: string;
  age: number;
  phoneNumber: string;
}
