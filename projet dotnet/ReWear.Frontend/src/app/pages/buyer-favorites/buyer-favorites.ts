import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { BuyerFavoritesService } from '../../services/buyer-favorites.service';
import { BuyerCartService } from '../../services/buyer-cart.service';

@Component({
  selector: 'app-buyer-favorites',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './buyer-favorites.html',
  styleUrl: './buyer-favorites.css'
})
export class BuyerFavorites implements OnInit {

  readonly navLinks = [
    { path: '/buyer-dashboard', label: 'Dashboard', icon: '⌂' },
    { path: '/buyer-cart', label: 'My Cart', icon: '🛒' },
    { path: '/buyer-favorites', label: 'My Favorites', icon: '♡' },
    { path: '/buyer-orders', label: 'My Orders', icon: '▤' },
    { path: '/buyer-messages', label: 'My Messages', icon: '✉' },
    { path: '/buyer-profile', label: 'My Profile', icon: '♙' }
  ];

  favorites: any[] = [];
  loading = true;
  errorMessage = '';      // loading problems (hides the list)
  actionError = '';       // remove problems (keeps the list)
  removingId: number | null = null;
  cartCount = 0;
  userId: number | null = null;

  constructor(
    private favoritesService: BuyerFavoritesService,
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

    this.loadFavorites();
  }

  loadFavorites(): void {
    if (!this.userId) return;

    this.loading = true;
    this.errorMessage = '';

    this.favoritesService.getFavorites(this.userId)
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: any) => {
          // The API may send the category as text or as an object.
          this.favorites = (Array.isArray(data) ? data : []).map((item: any) => ({
            ...item,
            category: item.category?.name ?? item.category ?? ''
          }));
        },
        error: (error: unknown) => {
          console.error('Error loading favorites:', error);
          this.errorMessage = 'Unable to load your favorites.';
        }
      });
  }

  removeFavorite(productId: number): void {
    if (!this.userId || this.removingId !== null) return;

    this.removingId = productId;
    this.actionError = '';

    this.favoritesService.removeFavorite(this.userId, productId)
      .pipe(finalize(() => {
        this.removingId = null;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: () => {
          this.favorites = this.favorites.filter(favorite => favorite.id !== productId);
        },
        error: (error: unknown) => {
          console.error('Error removing favorite:', error);
          this.actionError = 'Unable to remove this favorite.';
        }
      });
  }

  viewProduct(productId: number): void {
    this.router.navigate(['/buyer/product', productId]);
  }

  logout(): void {
    localStorage.removeItem('user');
    this.router.navigate(['/']).then(() => window.location.reload());
  }
}
