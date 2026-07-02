import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Page, ProductRequest, ProductResponse } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private apiUrl = `${environment.apiUrl}/products`;

  constructor(private http: HttpClient) {}

  getAll(page = 0, size = 20, sortBy = 'productId', sortOrder = 'asc'): Observable<Page<ProductResponse>> {
    const params = new HttpParams().set('page', page).set('size', size).set('sortBy', sortBy).set('sortOrder', sortOrder);
    return this.http.get<Page<ProductResponse>>(this.apiUrl, { params });
  }

  getById(id: number): Observable<ProductResponse> {
    return this.http.get<ProductResponse>(`${this.apiUrl}/${id}`);
  }

  search(query: string, page = 0, size = 20): Observable<Page<ProductResponse>> {
    const params = new HttpParams().set('query', query).set('page', page).set('size', size);
    return this.http.get<Page<ProductResponse>>(`${this.apiUrl}/search`, { params });
  }

  filter(filters: { categoryId?: number; brandId?: number; minPrice?: number; maxPrice?: number; search?: string }, page = 0, size = 20): Observable<Page<ProductResponse>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (filters.categoryId) params = params.set('categoryId', filters.categoryId);
    if (filters.brandId) params = params.set('brandId', filters.brandId);
    if (filters.minPrice != null) params = params.set('minPrice', filters.minPrice);
    if (filters.maxPrice != null) params = params.set('maxPrice', filters.maxPrice);
    if (filters.search) params = params.set('search', filters.search);
    return this.http.get<Page<ProductResponse>>(this.apiUrl, { params });
  }

  getByCategory(categoryId: number, page = 0, size = 20): Observable<Page<ProductResponse>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<Page<ProductResponse>>(`${this.apiUrl}/category/${categoryId}`, { params });
  }

  getRelated(id: number, limit = 6): Observable<ProductResponse[]> {
    return this.http.get<ProductResponse[]>(`${this.apiUrl}/${id}/related?limit=${limit}`);
  }

  getTopRated(): Observable<ProductResponse[]> {
    return this.http.get<ProductResponse[]>(`${this.apiUrl}/top-rated`);
  }

  getNewArrivals(): Observable<ProductResponse[]> {
    return this.http.get<ProductResponse[]>(`${this.apiUrl}/new-arrivals`);
  }

  create(req: ProductRequest): Observable<ProductResponse> {
    return this.http.post<ProductResponse>(this.apiUrl, req);
  }

  update(id: number, req: ProductRequest): Observable<ProductResponse> {
    return this.http.put<ProductResponse>(`${this.apiUrl}/${id}`, req);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
