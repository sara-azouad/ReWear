import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MessagesService {

  private apiUrl = 'https://localhost:7012/api/messages';

  constructor(private http: HttpClient) { }

  // People the user has exchanged messages with
  getContacts(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${userId}/contacts`);
  }

  getConversation(userId: number, contactId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${userId}/${contactId}`);
  }

  sendMessage(userId: number, receiverId: number, content: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${userId}`, { receiverId, content });
  }
}
