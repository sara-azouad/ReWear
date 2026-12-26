
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AccountService {

  private apiUrl = 'https://localhost:7012/api/account';

  constructor(private http: HttpClient) { }

  // Get seller profile
  getProfile(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${userId}`);
  }

  // Update seller profile
  updateProfile(userId: number, profile: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${userId}`, profile);
  }

  // Change seller password
  changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string
  ): Observable<any> {

    return this.http.post(
      `${this.apiUrl}/${userId}/change-password`,
      {
        currentPassword,
        newPassword
      }
    );
  }
}
