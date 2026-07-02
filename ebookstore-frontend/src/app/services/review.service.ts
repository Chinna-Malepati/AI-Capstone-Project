import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Page, ReviewRequest, ReviewResponse } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private apiUrl = `${environment.apiUrl}/reviews`;

  constructor(private http: HttpClient) {}

  getByProduct(productId: number, page = 0, size = 10): Observable<Page<ReviewResponse>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<Page<ReviewResponse>>(`${this.apiUrl}/product/${productId}`, { params });
  }

  add(req: ReviewRequest): Observable<ReviewResponse> {
    return this.http.post<ReviewResponse>(this.apiUrl, req);
  }

  delete(reviewId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${reviewId}`);
  }
}
