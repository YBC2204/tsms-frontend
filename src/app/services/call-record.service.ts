import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CallRecord, CallRecordRequest } from '../models/call-record.model';

@Injectable({
  providedIn: 'root'
})
export class CallRecordService {

  private baseUrl = `${environment.apiUrl}/callrecords`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<CallRecord[]> {
    return this.http.get<CallRecord[]>(this.baseUrl);
  }

  getById(id: number): Observable<CallRecord> {
    return this.http.get<CallRecord>(`${this.baseUrl}/${id}`);
  }

  create(callRecord: CallRecordRequest): Observable<CallRecord> {
    return this.http.post<CallRecord>(
      this.baseUrl,
      callRecord
    );
  }

  update(id: number, callRecord: CallRecordRequest): Observable<CallRecord> {
    return this.http.put<CallRecord>(
      `${this.baseUrl}/${id}`,
      callRecord
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}