
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { BuyerOrdersService } from '../../services/buyer-orders.service';

@Component({
  selector: 'app-buyer-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './buyer-orders.html',
  styleUrl: './buyer-orders.css'
})
export class BuyerOrders implements OnInit {

  orders: any[] = [];
  loading = true;
  errorMessage = '';
  successMessage = '';
  userId: number | null = null;

  constructor(
    private ordersService: BuyerOrdersService,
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

      this.loadOrders();

    } catch {
      this.errorMessage = 'Unable to read user information.';
      this.loading = false;
    }
  }

  loadOrders(): void {
    if (!this.userId) return;

    this.loading = true;
    this.errorMessage = '';

    this.ordersService.getBuyerOrders(this.userId).subscribe({
      next: (data) => {
        this.orders = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading orders:', error);
        this.errorMessage = 'Unable to load your orders.';
        this.loading = false;
      }
    });
  }

  cancelOrder(orderId: number): void {
    if (!this.userId) return;

    const confirmed = confirm(
      'Are you sure you want to cancel this order?'
    );

    if (!confirmed) return;

    this.ordersService.cancelOrder(this.userId, orderId).subscribe({
      next: (response) => {
        this.successMessage = response.message || 'Order cancelled successfully.';
        this.loadOrders();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to cancel this order.';
      }
    });
  }

  canCancel(status: string): boolean {
    return status !== 'Cancelled' &&
      status !== 'Shipped' &&
      status !== 'Delivered';
  }

  goBack(): void {
    this.router.navigate(['/buyer-dashboard']);
  }

  logout(): void {
    localStorage.removeItem('user');
    this.router.navigate(['/']);
  }
}
