
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductsService {

  private apiUrl = 'https://localhost:7012/api/products';
  private categoriesUrl = 'https://localhost:7012/api/categories';
  private buyerApiUrl = 'https://localhost:7012/api/buyer/products';

  constructor(private http: HttpClient) { }

  getSellerProducts(sellerId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/seller/${sellerId}`);
  }

  getProductById(id: number, sellerId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}/seller/${sellerId}`);
  }

  addProduct(product: any): Observable<any> {
    return this.http.post(this.apiUrl, product);
  }

  updateProduct(product: any): Observable<any> {
    return this.http.put(this.apiUrl, product);
  }

  deleteProduct(id: number, sellerId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}/seller/${sellerId}`);
  }

  getCategories(): Observable<any> {
    return this.http.get(this.categoriesUrl);
  }

  // Buyer: get all available products
  getAvailableProducts(): Observable<any[]> {
    return this.http.get<any[]>(this.buyerApiUrl);
  }
}
