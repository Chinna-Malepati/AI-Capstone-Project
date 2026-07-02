import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AddressRequest, AddressResponse } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AddressService {
  private apiUrl = `${environment.apiUrl}/addresses`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<AddressResponse[]> {
    return this.http.get<AddressResponse[]>(this.apiUrl);
  }

  add(req: AddressRequest): Observable<AddressResponse> {
    return this.http.post<AddressResponse>(this.apiUrl, req);
  }

  update(id: number, req: AddressRequest): Observable<AddressResponse> {
    return this.http.put<AddressResponse>(`${this.apiUrl}/${id}`, req);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  setDefault(id: number): Observable<AddressResponse> {
    return this.http.patch<AddressResponse>(`${this.apiUrl}/${id}/default`, {});
  }
}
