
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BuyerFavoritesService {

  private apiUrl = 'https://localhost:7012/api/buyer/favorites';

  constructor(private http: HttpClient) { }

  getFavorites(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${userId}`);
  }

  addFavorite(userId: number, productId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${userId}`, {
      productId: productId
    });
  }

  removeFavorite(userId: number, productId: number): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/${userId}/${productId}`
    );
  }
}
