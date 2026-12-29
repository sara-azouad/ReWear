import { Component, Input, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { MessagesService } from '../../services/messages.service';

// Used by the buyer page and by the seller dashboard
@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './messages.html',
  styleUrls: ['../buyer-profile/buyer-profile.css', './messages.css']
})
export class Messages implements OnInit {

  @Input() userId = 0;
  @Input() contact: any = null;   // conversation to open first: { id, fullName }

  contacts: any[] = [];
  messages: any[] = [];
  newMessage = '';
  loading = true;
  sending = false;
  errorMessage = '';

  constructor(
    private messagesService: MessagesService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    if (this.contact) {
      this.openConversation(this.contact);
    } else {
      this.loadContacts();
    }
  }

  loadContacts(): void {
    this.messagesService.getContacts(this.userId)
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: any) => {
          this.contacts = Array.isArray(data) ? data : [];
        },
        error: (error: unknown) => {
          console.error('Error loading contacts:', error);
          this.errorMessage = 'Unable to load your conversations.';
        }
      });
  }

  openConversation(contact: any): void {
    if (this.contact?.id !== contact.id) {
      this.messages = [];
      this.newMessage = '';
    }

    this.contact = contact;
    this.errorMessage = '';

    this.messagesService.getConversation(this.userId, contact.id)
      .subscribe({
        next: (data: any) => {
          // Ignore the answer if another conversation was opened meanwhile.
          if (this.contact.id === contact.id) {
            this.messages = Array.isArray(data) ? data : [];
          }
          this.loadContacts();   // refreshes the unread counters
        },
        error: (error: unknown) => {
          console.error('Error loading conversation:', error);
          this.errorMessage = 'Unable to load this conversation.';
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  send(): void {
    const content = this.newMessage.trim();

    if (!content || this.sending) return;

    this.sending = true;
    this.errorMessage = '';

    this.messagesService.sendMessage(this.userId, this.contact.id, content)
      .pipe(finalize(() => {
        this.sending = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: () => {
          this.newMessage = '';
          this.openConversation(this.contact);
        },
        error: (error: any) => {
          this.errorMessage = error.error?.message || 'Unable to send your message.';
        }
      });
  }
}
