import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { BuyerOrdersService } from '../../services/buyer-orders.service';
import { BuyerCartService } from '../../services/buyer-cart.service';
import { ReviewForm } from '../review-form/review-form';

@Component({
  selector: 'app-buyer-orders',
  standalone: true,
  imports: [CommonModule, RouterLink, ReviewForm],
  templateUrl: './buyer-orders.html',
  styleUrl: './buyer-orders.css'
})
export class BuyerOrders implements OnInit {

  readonly navLinks = [
    { path: '/buyer-dashboard', label: 'Dashboard', icon: '⌂' },
    { path: '/buyer-cart', label: 'My Cart', icon: '🛒' },
    { path: '/buyer-favorites', label: 'My Favorites', icon: '♡' },
    { path: '/buyer-orders', label: 'My Orders', icon: '▤' },
    { path: '/buyer-messages', label: 'My Messages', icon: '✉' },
    { path: '/buyer-profile', label: 'My Profile', icon: '♙' }
  ];

  orders: any[] = [];
  statusFilter = 'All';
  loading = true;
  errorMessage = '';      // loading problems (hides the list)
  actionError = '';       // cancel problems (keeps the list)
  successMessage = '';
  cancellingId: number | null = null;
  cartCount = 0;
  userId: number | null = null;

  private messageTimer?: ReturnType<typeof setTimeout>;

  constructor(
    private ordersService: BuyerOrdersService,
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

    this.loadOrders();
  }

  loadOrders(): void {
    if (!this.userId) return;

    this.loading = true;
    this.errorMessage = '';

    this.ordersService.getBuyerOrders(this.userId)
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: any) => {
          this.orders = (Array.isArray(data) ? [...data] : []).sort((a, b) =>
            new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
          );

          if (!this.statuses.includes(this.statusFilter)) {
            this.statusFilter = 'All';
          }
        },
        error: (error: unknown) => {
          console.error('Error loading orders:', error);
          this.errorMessage = 'Unable to load your orders.';
        }
      });
  }

  // Only the statuses that appear in this buyer's orders
  get statuses(): string[] {
    return ['All', ...new Set(this.orders.map(order => String(order.status)))];
  }

  get filteredOrders(): any[] {
    return this.statusFilter === 'All'
      ? this.orders
      : this.orders.filter(order => String(order.status) === this.statusFilter);
  }

  cancelOrder(orderId: number): void {
    if (!this.userId || this.cancellingId !== null) return;

    if (!confirm('Are you sure you want to cancel this order?')) return;

    this.cancellingId = orderId;
    this.actionError = '';

    this.ordersService.cancelOrder(this.userId, orderId)
      .pipe(finalize(() => {
        this.cancellingId = null;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (response: any) => {
          this.showSuccess(response?.message || 'Order cancelled successfully.');
          this.loadOrders();
        },
        error: (error: any) => {
          this.actionError = error.error?.message || 'Unable to cancel this order.';
        }
      });
  }

  canCancel(status: string): boolean {
    return !['cancelled', 'rejected', 'shipped', 'delivered']
      .includes(String(status || '').toLowerCase());
  }

  statusClass(status: string): string {
    return 'status-' + String(status || '').toLowerCase();
  }

  logout(): void {
    localStorage.removeItem('user');
    this.router.navigate(['/']).then(() => window.location.reload());
  }

  private showSuccess(message: string): void {
    clearTimeout(this.messageTimer);
    this.successMessage = message;
    this.messageTimer = setTimeout(() => {
      this.successMessage = '';
      this.cdr.detectChanges();
    }, 4000);
  }
}
