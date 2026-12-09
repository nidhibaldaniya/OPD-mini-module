import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Consultation, ConsultationRequest } from '../models/consultation.model';

@Injectable({
  providedIn: 'root'
})
export class ConsultationService {
  private readonly baseUrl = `${environment.apiBaseUrl}/consultations`;

  constructor(private readonly http: HttpClient) {}

  saveConsultation(request: ConsultationRequest): Observable<Consultation> {
    return this.http.post<Consultation>(this.baseUrl, request);
  }

  getConsultationsByPatient(patientId: number): Observable<Consultation[]> {
    return this.http.get<Consultation[]>(`${this.baseUrl}/patient/${patientId}`);
  }
}
