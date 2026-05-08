import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Patient,
  CreatePatientDto,
  DashboardStats,
  PaginatedResponse,
  PatientQueryParams,
  PatientStatus,
} from '../../models/patient.model';

@Injectable({ providedIn: 'root' })
export class PatientService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3000/api';

  getPatients(params: PatientQueryParams = {}): Observable<PaginatedResponse<Patient>> {
    let httpParams = new HttpParams();

    if (params.search?.trim()) {
      httpParams = httpParams.set('search', params.search.trim());
    }
    if (params.status) {
      httpParams = httpParams.set('status', params.status);
    }
    if (params.page !== undefined) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    if (params.pageSize !== undefined) {
      httpParams = httpParams.set('pageSize', params.pageSize.toString());
    }

    return this.http.get<PaginatedResponse<Patient>>(`${this.baseUrl}/patients`, {
      params: httpParams,
    });
  }

  getPatientById(id: string): Observable<Patient> {
    return this.http.get<Patient>(`${this.baseUrl}/patients/${id}`);
  }

  createPatient(dto: CreatePatientDto): Observable<Patient> {
    return this.http.post<Patient>(`${this.baseUrl}/patients`, dto);
  }

  updatePatientStatus(id: string, status: PatientStatus): Observable<Patient> {
    return this.http.put<Patient>(`${this.baseUrl}/patients/${id}`, { status });
  }

  getStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.baseUrl}/stats`);
  }
}
