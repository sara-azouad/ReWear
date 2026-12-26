
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrdersService {

  private apiUrl = 'https://localhost:7012/api/orders';

  constructor(private http: HttpClient) { }

  // Get orders containing products belonging to a seller
  getSellerOrders(sellerId: number): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/seller/${sellerId}`
    );
  }

  // Update an order's status
  updateOrderStatus(
    orderId: number,
    sellerId: number,
    status: string
  ): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/${orderId}/status?sellerId=${sellerId}`,
      { status: status }
    );
  }
}
