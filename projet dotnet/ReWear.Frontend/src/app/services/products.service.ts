
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductsService {

  private apiUrl = 'https://localhost:7012/api/products';
  private categoriesUrl = 'https://localhost:7012/api/categories';

  constructor(private http: HttpClient) { }

  // Get products belonging to a seller
  getSellerProducts(sellerId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/seller/${sellerId}`);
  }

  // Get a product by ID
  getProductById(id: number, sellerId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}/seller/${sellerId}`);
  }

  // Add a product
  addProduct(product: any): Observable<any> {
    return this.http.post(this.apiUrl, product);
  }

  // Update a product
  updateProduct(product: any): Observable<any> {
    return this.http.put(this.apiUrl, product);
  }

  // Delete a product
  deleteProduct(id: number, sellerId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}/seller/${sellerId}`);
  }

  // Get all categories
  getCategories(): Observable<any> {
    return this.http.get(this.categoriesUrl);
  }
}
