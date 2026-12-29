import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  BuyerCartService,
  CartItem
} from '../../services/buyer-cart.service';

@Component({
  selector: 'app-buyer-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './buyer-cart.html',
  styleUrl: './buyer-cart.css'
})
export class BuyerCart implements OnInit {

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

  constructor(
    private cartService: BuyerCartService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadCart();
  }

  // Second-hand pieces are unique: one entry per product, one unit each.
  loadCart(): void {
    const stored = this.cartService.getCart();

    this.cartItems = stored
      .filter((item, index) =>
        stored.findIndex(other => other.productId === item.productId) === index)
      .map(item => ({ ...item, quantity: 1 }));

    const changed = stored.length !== this.cartItems.length ||
      stored.some(item => item.quantity !== 1);

    if (changed) {
      this.saveCart();
    } else {
      this.calculateTotal();
    }
  }

  removeItem(productId: number): void {
    this.cartItems = this.cartItems.filter(
      item => item.productId !== productId
    );

    this.saveCart();
  }

  checkout(): void {
    if (this.cartItems.length > 0) {
      this.router.navigate(['/buyer-checkout']);
    }
  }

  logout(): void {
    localStorage.removeItem('user');
    this.router.navigate(['/']).then(() => window.location.reload());
  }

  private saveCart(): void {
    localStorage.setItem('buyerCart', JSON.stringify(this.cartItems));
    this.calculateTotal();
  }

  private calculateTotal(): void {
    this.total = this.cartItems.reduce((sum, item) => sum + Number(item.price || 0), 0);
  }
}
