
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BuyerProfileService {

  private apiUrl = 'https://localhost:7012/api/buyer/profile';

  constructor(private http: HttpClient) { }

  getProfile(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${userId}`);
  }

  updateProfile(userId: number, profile: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${userId}`, profile);
  }
}
