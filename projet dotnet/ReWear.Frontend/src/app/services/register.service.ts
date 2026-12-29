import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RegisterService {

  private apiUrl = 'https://localhost:7012/api/register';

  constructor(private http: HttpClient) { }

  // Create a buyer account
  register(account: any): Observable<any> {
    return this.http.post(this.apiUrl, account);
  }
}
