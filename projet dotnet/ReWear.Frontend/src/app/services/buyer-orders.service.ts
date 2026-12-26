
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BuyerOrdersService {

  private apiUrl = 'https://localhost:7012/api/buyer/orders';

  constructor(private http: HttpClient) { }

  // Get all orders of a buyer
  getBuyerOrders(buyerId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${buyerId}`);
  }

  // Cancel an order
  cancelOrder(buyerId: number, orderId: number): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/${buyerId}/${orderId}/cancel`,
      {}
    );
  }
}
