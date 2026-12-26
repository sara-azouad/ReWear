
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { BuyerFavoritesService } from '../../services/buyer-favorites.service';

@Component({
  selector: 'app-buyer-favorites',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './buyer-favorites.html',
  styleUrl: './buyer-favorites.css'
})
export class BuyerFavorites implements OnInit {

  favorites: any[] = [];
  loading = true;
  errorMessage = '';
  userId: number | null = null;

  constructor(
    private favoritesService: BuyerFavoritesService,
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

      this.loadFavorites();

    } catch {
      this.errorMessage = 'Unable to read user information.';
      this.loading = false;
    }
  }

  loadFavorites(): void {
    if (!this.userId) return;

    this.loading = true;
    this.errorMessage = '';

    this.favoritesService.getFavorites(this.userId).subscribe({
      next: (data) => {
        this.favorites = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading favorites:', error);
        this.errorMessage = 'Unable to load your favorites.';
        this.loading = false;
      }
    });
  }

  removeFavorite(productId: number): void {
    if (!this.userId) return;

    this.favoritesService.removeFavorite(this.userId, productId).subscribe({
      next: () => {
        this.favorites = this.favorites.filter(
          favorite => favorite.id !== productId
        );
      },
      error: (error) => {
        console.error('Error removing favorite:', error);
        this.errorMessage = 'Unable to remove this favorite.';
      }
    });
  }

  viewProduct(productId: number): void {
    this.router.navigate(['/buyer/product', productId]);
  }

  goBack(): void {
    this.router.navigate(['/buyer-dashboard']);
  }

  logout(): void {
    localStorage.removeItem('user');
    this.router.navigate(['/']);
  }
}
