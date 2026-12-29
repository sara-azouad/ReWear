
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

  // =========================
  // DASHBOARD
  // =========================

  getDashboard(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/dashboard`);
  }

  // =========================
  // USERS CRUD
  // =========================

  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/users`);
  }

  addUser(user: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/users`, user);
  }

  updateUser(id: number, user: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/users/${id}`, user);
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/users/${id}`);
  }

  // =========================
  // PRODUCTS CRUD
  // =========================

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

  // =========================
  // CATEGORIES CRUD
  // =========================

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
