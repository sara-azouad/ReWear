
import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { Router, RouterOutlet } from '@angular/router';
import { Register } from './pages/register/register';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, FormsModule, HttpClientModule, Register],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  email = '';
  password = '';
  message = '';
  showRegister = false;
  private cdr = inject(ChangeDetectorRef);
  isLoggedIn = false;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    // Restore the login when the page is refreshed
    const savedUser = localStorage.getItem('user');

    if (savedUser) {
      const user = JSON.parse(savedUser);
      const role = user.role?.toLowerCase();

      this.isLoggedIn = true;

      if (role === 'buyer') {
        this.router.navigate(['/buyer-dashboard']);
      } else if (role === 'seller') {
        this.router.navigate(['/seller-dashboard']);
      } else if (role === 'admin') {
        this.router.navigate(['/admin-dashboard']);
      } else {
        localStorage.removeItem('user');
        this.isLoggedIn = false;
      }
    }
  }

  openRegister(event: Event) {
    event.preventDefault();
    this.message = '';
    this.showRegister = true;
  }

  closeRegister(message: string) {
    this.showRegister = false;
    this.message = message;
  }

  login() {

    const userData = {
      email: this.email,
      password: this.password
    };

    this.http.post<any>(
      'https://localhost:7012/api/auth/login',
      userData
    ).subscribe({

      next: (response) => {

        const role = response.role?.toLowerCase();

        // Save the logged-in user
        localStorage.setItem('user', JSON.stringify(response));

        let dashboardPath = '';

        if (role === 'buyer') {
          dashboardPath = '/buyer-dashboard';
        } else if (role === 'seller') {
          dashboardPath = '/seller-dashboard';
        } else if (role === 'admin') {
          dashboardPath = '/admin-dashboard';
        }

        if (dashboardPath) {
          this.isLoggedIn = true;
          this.router.navigate([dashboardPath]);
        } else {
          localStorage.removeItem('user');
          this.message = 'Unknown user role.';
        }

        // Refresh the view once the request has finished.
        this.cdr.detectChanges();

      },

      error: (error) => {
        this.message =
          error.error?.message || 'Login failed. Please try again.';
        this.cdr.detectChanges();
      }

    });
  }
}
