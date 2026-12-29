import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';

import { BuyerCartService, CartItem } from '../../services/buyer-cart.service';
import { BuyerCheckoutService } from '../../services/buyer-checkout.service';

@Component({
  selector: 'app-buyer-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './buyer-checkout.html',
  styleUrl: './buyer-checkout.css'
})
export class BuyerCheckout implements OnInit {

  readonly navLinks = [
    { path: '/buyer-dashboard', label: 'Dashboard', icon: '⌂' },
    { path: '/buyer-cart', label: 'My Cart', icon: '🛒' },
    { path: '/buyer-favorites', label: 'My Favorites', icon: '♡' },
    { path: '/buyer-orders', label: 'My Orders', icon: '▤' },
    { path: '/buyer-messages', label: 'My Messages', icon: '✉' },
    { path: '/buyer-profile', label: 'My Profile', icon: '♙' }
  ];

  cartItems: CartItem[] = [];
  total = 0;

  deliveryAddress = '';
  loading = false;
  orderPlaced = false;   // blocks a second order while redirecting
  errorMessage = '';

  constructor(
    private cartService: BuyerCartService,
    private checkoutService: BuyerCheckoutService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    const stored = this.cartService.getCart();

    // Second-hand pieces are unique: keep one entry per product.
    this.cartItems = stored.filter((item, index) =>
      stored.findIndex(other => other.productId === item.productId) === index);

    this.total = this.cartItems.reduce((sum, item) => sum + Number(item.price || 0), 0);

    if (this.cartItems.length === 0) {
      this.router.navigate(['/buyer-cart']);
    }
  }

  confirmOrder(): void {
    if (this.loading || this.orderPlaced || this.cartItems.length === 0) return;

    this.errorMessage = '';
    const deliveryAddress = this.deliveryAddress.trim();

    if (!deliveryAddress) {
      this.errorMessage = 'Please enter your delivery address.';
      return;
    }

    const buyerId = this.readUserId();

    if (!buyerId) {
      this.errorMessage = 'Please log in before placing an order.';
      return;
    }

    this.loading = true;

    this.checkoutService.checkout({
      buyerId,
      deliveryAddress,
      items: this.cartItems.map(item => ({ productId: item.productId, quantity: 1 }))
    })
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: () => {
          this.orderPlaced = true;
          this.cartService.clearCart();
          setTimeout(() => this.router.navigate(['/buyer-orders']), 1500);
        },
        error: (error: any) => {
          this.errorMessage =
            error.error?.message || 'An error occurred while placing your order.';
        }
      });
  }

  logout(): void {
    localStorage.removeItem('user');
    this.router.navigate(['/']).then(() => window.location.reload());
  }

  private readUserId(): number {
    try {
      return Number(JSON.parse(localStorage.getItem('user') || '{}').userId) || 0;
    } catch {
      return 0;
    }
  }
}
