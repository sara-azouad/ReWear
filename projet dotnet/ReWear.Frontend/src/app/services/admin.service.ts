import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = 'https://localhost:7012/api/admin';
  private productsUrl = 'https://localhost:7012/api/products';
  private categoriesUrl = 'https://localhost:7012/api/categories';

  constructor(private http: HttpClient) { }

  // Dashboard
  getDashboard(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/dashboard`);
  }

  // Users
  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/users`);
  }

  // Products
  getProducts(): Observable<any[]> {
    return this.http.get<any[]>(`${this.productsUrl}/admin/all`);
  }

  addProduct(product: any): Observable<any> {
    return this.http.post<any>(`${this.productsUrl}/admin`, product);
  }

  updateProduct(id: number, product: any): Observable<any> {
    return this.http.put<any>(`${this.productsUrl}/admin/${id}`, product);
  }

  deleteProduct(id: number): Observable<any> {
    return this.http.delete<any>(`${this.productsUrl}/admin/${id}`);
  }

  updateProductAvailability(id: number, isAvailable: boolean): Observable<any> {
    return this.http.patch<any>(
      `${this.productsUrl}/admin/${id}/availability`,
      { isAvailable }
    );
  }

  // Categories
  getCategories(): Observable<any[]> {
    return this.http.get<any[]>(this.categoriesUrl);
  }

  addCategory(category: any): Observable<any> {
    return this.http.post<any>(this.categoriesUrl, category);
  }

  updateCategory(id: number, category: any): Observable<any> {
    return this.http.put<any>(`${this.categoriesUrl}/${id}`, category);
  }

  deleteCategory(id: number): Observable<any> {
    return this.http.delete<any>(`${this.categoriesUrl}/${id}`);
  }
}
