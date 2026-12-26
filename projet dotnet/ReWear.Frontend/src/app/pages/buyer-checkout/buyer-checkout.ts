
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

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

  cartItems: CartItem[] = [];
  total = 0;

  deliveryAddress = '';
  loading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private cartService: BuyerCartService,
    private checkoutService: BuyerCheckoutService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.cartItems = this.cartService.getCart();
    this.calculateTotal();

    if (this.cartItems.length === 0) {
      this.router.navigate(['/buyer-cart']);
    }
  }

  calculateTotal(): void {
    this.total = this.cartItems.reduce(
      (sum, item) => sum + item.price,
      0
    );
  }

  confirmOrder(): void {
    this.errorMessage = '';

    if (!this.deliveryAddress.trim()) {
      this.errorMessage = 'Please enter your delivery address.';
      return;
    }

    if (this.cartItems.length === 0) {
      this.errorMessage = 'Your cart is empty.';
      return;
    }

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const buyerId = Number(user.userId);

    if (!buyerId) {
      this.errorMessage = 'Please log in before placing an order.';
      return;
    }

    const request = {
      buyerId: buyerId,
      deliveryAddress: this.deliveryAddress.trim(),
      items: this.cartItems.map(item => ({
        productId: item.productId,
        quantity: 1
      }))
    };

    this.loading = true;

    this.checkoutService.checkout(request).subscribe({
      next: () => {
        this.cartService.clearCart();
        this.successMessage = 'Your order has been placed successfully!';
        this.loading = false;

        setTimeout(() => {
          this.router.navigate(['/buyer-orders']);
        }, 1500);
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.error?.message ||
          'An error occurred while placing your order.';
      }
    });
  }
}
