import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReviewsService {

  private apiUrl = 'https://localhost:7012/api/reviews';

  constructor(private http: HttpClient) { }

  getSellerReviews(sellerId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/seller/${sellerId}`);
  }

  addReview(buyerId: number, review: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/${buyerId}`, review);
  }
}
