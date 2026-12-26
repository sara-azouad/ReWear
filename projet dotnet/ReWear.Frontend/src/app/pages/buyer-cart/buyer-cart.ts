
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

  cartItems: CartItem[] = [];
  total = 0;

  constructor(
    private cartService: BuyerCartService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.cartItems = this.cartService.getCart();
    this.calculateTotal();
  }

  calculateTotal(): void {
    this.total = this.cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }

  increaseQuantity(item: CartItem): void {
    item.quantity++;
    this.saveCart();
  }

  decreaseQuantity(item: CartItem): void {
    if (item.quantity > 1) {
      item.quantity--;
      this.saveCart();
    }
  }

  removeItem(productId: number): void {
    this.cartItems = this.cartItems.filter(
      item => item.productId !== productId
    );

    this.saveCart();
  }

  saveCart(): void {
    localStorage.setItem('buyerCart', JSON.stringify(this.cartItems));
    this.calculateTotal();
  }

  continueShopping(): void {
    this.router.navigate(['/buyer-dashboard']);
  }

  checkout(): void {
    if (this.cartItems.length === 0) {
      return;
    }

    this.router.navigate(['/buyer-checkout']);
  }

}
