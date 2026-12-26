
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CheckoutItem {
  productId: number;
  quantity: number;
}

export interface CheckoutRequest {
  buyerId: number;
  deliveryAddress: string;
  items: CheckoutItem[];
}

@Injectable({
  providedIn: 'root'
})
export class BuyerCheckoutService {

  private apiUrl = 'https://localhost:7012/api/buyer/orders';

  constructor(private http: HttpClient) { }

  checkout(request: CheckoutRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/checkout`, request);
  }
}
