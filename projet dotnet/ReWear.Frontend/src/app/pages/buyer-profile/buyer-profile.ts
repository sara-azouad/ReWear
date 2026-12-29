import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { BuyerProfileService } from '../../services/buyer-profile.service';
import { BuyerCartService } from '../../services/buyer-cart.service';

@Component({
  selector: 'app-buyer-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './buyer-profile.html',
  styleUrl: './buyer-profile.css'
})
export class BuyerProfile implements OnInit {

  readonly navLinks = [
    { path: '/buyer-dashboard', label: 'Dashboard', icon: '⌂' },
    { path: '/buyer-cart', label: 'My Cart', icon: '🛒' },
    { path: '/buyer-favorites', label: 'My Favorites', icon: '♡' },
    { path: '/buyer-orders', label: 'My Orders', icon: '▤' },
    { path: '/buyer-messages', label: 'My Messages', icon: '✉' },
    { path: '/buyer-profile', label: 'My Profile', icon: '♙' }
  ];

  userId: number | null = null;
  cartCount = 0;

  profile = { fullName: '', email: '', phone: '', createdAt: '' };
  private savedProfile = { ...this.profile };

  loading = true;
  loaded = false;   // the form only shows once the real data has arrived
  saving = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private profileService: BuyerProfileService,
    private cartService: BuyerCartService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.cartCount = this.cartService.getCartCount();

    const storedUser = localStorage.getItem('user');

    if (!storedUser) {
      this.router.navigate(['/']);
      return;
    }

    try {
      this.userId = Number(JSON.parse(storedUser).userId);
    } catch {
      this.userId = null;
    }

    if (!this.userId) {
      this.errorMessage = 'User information not found. Please log in again.';
      this.loading = false;
      return;
    }

    this.loadProfile();
  }

  get hasChanges(): boolean {
    return this.profile.fullName !== this.savedProfile.fullName ||
      this.profile.email !== this.savedProfile.email ||
      this.profile.phone !== this.savedProfile.phone;
  }

  loadProfile(): void {
    if (!this.userId) return;

    this.loading = true;
    this.errorMessage = '';

    this.profileService.getProfile(this.userId)
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: any) => {
          this.profile = {
            fullName: data.fullName || '',
            email: data.email || '',
            phone: data.phone || '',
            createdAt: data.createdAt || ''
          };
          this.savedProfile = { ...this.profile };
          this.loaded = true;
        },
        error: (error: unknown) => {
          console.error('Error loading profile:', error);
          this.errorMessage = 'Unable to load your profile.';
        }
      });
  }

  updateProfile(): void {
    if (!this.userId || this.saving) return;

    this.errorMessage = '';
    this.successMessage = '';

    const fullName = this.profile.fullName.trim();
    const email = this.profile.email.trim();
    const phone = this.profile.phone.trim();

    if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.errorMessage = 'Please enter your name and a valid email address.';
      return;
    }

    this.saving = true;

    this.profileService.updateProfile(this.userId, { fullName, email, phone })
      .pipe(finalize(() => {
        this.saving = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (response: any) => {
          this.profile = { ...this.profile, fullName, email, phone };
          this.savedProfile = { ...this.profile };
          this.successMessage = response?.message || 'Profile updated successfully.';
          this.updateLocalUser(fullName, email);
        },
        error: (error: any) => {
          console.error('Error updating profile:', error);
          this.errorMessage = error.error?.message || 'Unable to update your profile.';
        }
      });
  }

  discardChanges(): void {
    this.profile = { ...this.savedProfile };
    this.errorMessage = '';
  }

  logout(): void {
    localStorage.removeItem('user');
    this.router.navigate(['/']).then(() => window.location.reload());
  }

  private updateLocalUser(fullName: string, email: string): void {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '');
      localStorage.setItem('user', JSON.stringify({ ...user, fullName, email }));
    } catch (error) {
      console.error('Unable to update local user information:', error);
    }
  }
}
