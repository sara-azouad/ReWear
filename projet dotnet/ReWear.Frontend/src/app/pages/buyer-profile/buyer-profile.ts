
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { BuyerProfileService } from '../../services/buyer-profile.service';

@Component({
  selector: 'app-buyer-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './buyer-profile.html',
  styleUrl: './buyer-profile.css'
})
export class BuyerProfile implements OnInit {

  userId: number | null = null;

  profile = {
    fullName: '',
    email: '',
    phone: '',
    createdAt: ''
  };

  loading = true;
  saving = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private profileService: BuyerProfileService,
    private router: Router
  ) { }

  ngOnInit(): void {
    const storedUser = localStorage.getItem('user');

    if (!storedUser) {
      this.router.navigate(['/']);
      return;
    }

    try {
      const user = JSON.parse(storedUser);
      this.userId = Number(user.userId);

      if (!this.userId || isNaN(this.userId)) {
        this.errorMessage = 'User information not found.';
        this.loading = false;
        return;
      }

      this.loadProfile();

    } catch {
      this.errorMessage = 'Unable to read user information.';
      this.loading = false;
    }
  }

  loadProfile(): void {
    if (!this.userId) return;

    this.loading = true;
    this.errorMessage = '';

    this.profileService.getProfile(this.userId).subscribe({
      next: (data) => {
        this.profile = {
          fullName: data.fullName,
          email: data.email,
          phone: data.phone || '',
          createdAt: data.createdAt
        };

        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading profile:', error);
        this.errorMessage = 'Unable to load your profile.';
        this.loading = false;
      }
    });
  }

  updateProfile(): void {
    if (!this.userId) return;

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.profileService.updateProfile(this.userId, {
      fullName: this.profile.fullName,
      email: this.profile.email,
      phone: this.profile.phone
    }).subscribe({
      next: (response) => {
        this.successMessage = response.message || 'Profile updated successfully.';

        // Synchroniser les informations stockées localement
        const storedUser = localStorage.getItem('user');

        if (storedUser) {
          const user = JSON.parse(storedUser);
          user.fullName = this.profile.fullName;
          user.email = this.profile.email;
          localStorage.setItem('user', JSON.stringify(user));
        }

        this.saving = false;
      },
      error: (error) => {
        console.error('Error updating profile:', error);
        this.errorMessage = error.error?.message || 'Unable to update your profile.';
        this.saving = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/buyer-dashboard']);
  }

  logout(): void {
    localStorage.removeItem('user');
    this.router.navigate(['/']);
  }
}
