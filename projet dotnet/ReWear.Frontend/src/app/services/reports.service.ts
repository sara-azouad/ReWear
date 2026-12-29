import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReportsService {

  private apiUrl = 'https://localhost:7012/api/reports';

  constructor(private http: HttpClient) { }

  // Buyer: report a product
  addReport(userId: number, report: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/${userId}`, report);
  }

  // Admin: get all reports
  getReports(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Admin: resolve or reject a report
  updateStatus(reportId: number, status: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${reportId}/status`, { status });
  }
}
