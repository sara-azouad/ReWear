import { Component, EventEmitter, Output, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { RegisterService } from '../../services/register.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.html',
  styleUrls: ['../../app.css', './register.css']
})
export class Register {

  // Sends a message back to the login page when the form closes
  @Output() closed = new EventEmitter<string>();

  form = { fullName: '', email: '', phone: '', password: '', confirmPassword: '' };
  saving = false;
  errorMessage = '';

  constructor(
    private registerService: RegisterService,
    private cdr: ChangeDetectorRef
  ) { }

  register(): void {
    if (this.saving) return;

    this.errorMessage = '';

    const fullName = this.form.fullName.trim();
    const email = this.form.email.trim();
    const phone = this.form.phone.trim();
    const password = this.form.password;

    if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.errorMessage = 'Please enter your name and a valid email address.';
      return;
    }

    if (password.length < 8) {
      this.errorMessage = 'Password must contain at least 8 characters.';
      return;
    }

    if (password !== this.form.confirmPassword) {
      this.errorMessage = 'The passwords do not match.';
      return;
    }

    this.saving = true;

    this.registerService.register({ fullName, email, phone, password })
      .pipe(finalize(() => {
        this.saving = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (response: any) => {
          this.closed.emit(response?.message || 'Account created! You can now sign in.');
        },
        error: (error: any) => {
          console.error('Register error:', error);
          this.errorMessage = error.error?.message || 'Unable to create your account.';
        }
      });
  }

  goToLogin(event: Event): void {
    event.preventDefault();
    this.closed.emit('');
  }
}
