import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CartResponse, CreateOrderRequest, OrderResponse, Page, PaymentRequest, ProductResponse } from '../models/models';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private apiUrl = `${environment.apiUrl}/orders`;

  constructor(private http: HttpClient) {}

  placeOrder(req: CreateOrderRequest): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(this.apiUrl, req);
  }

  confirmPayment(orderId: number, req: PaymentRequest): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(`${this.apiUrl}/${orderId}/payment`, req);
  }

  getOrders(page = 0, size = 10): Observable<Page<OrderResponse>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<Page<OrderResponse>>(this.apiUrl, { params });
  }

  getById(id: number): Observable<OrderResponse> {
    return this.http.get<OrderResponse>(`${this.apiUrl}/${id}`);
  }

  cancel(id: number): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(`${this.apiUrl}/${id}/cancel`, {});
  }

  buyAgain(id: number): Observable<CartResponse> {
    return this.http.post<CartResponse>(`${this.apiUrl}/${id}/buy-again`, {});
  }

  getRecommendations(): Observable<ProductResponse[]> {
    return this.http.get<ProductResponse[]>(`${this.apiUrl}/recommendations`);
  }
}
