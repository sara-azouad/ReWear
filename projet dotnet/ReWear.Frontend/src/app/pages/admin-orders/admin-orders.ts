import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs/operators';
import { AdminOrdersService } from '../../services/admin-orders.service';

// All orders, shown in the Orders tab of the admin dashboard
@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-orders.html',
  styleUrl: '../admin-dashboard/admin-dashboard.css'
})
export class AdminOrders implements OnInit {

  readonly statuses = ['All', 'Pending', 'Accepted', 'Shipped', 'Delivered', 'Rejected', 'Cancelled'];

  orders: any[] = [];
  statusFilter = 'All';
  loading = false;
  errorMessage = '';

  constructor(
    private ordersService: AdminOrdersService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    this.errorMessage = '';

    this.ordersService.getOrders()
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: any) => {
          this.orders = Array.isArray(data) ? data : [];
        },
        error: (error: unknown) => {
          console.error('Orders loading error:', error);
          this.errorMessage = 'Unable to load orders.';
        }
      });
  }

  get filteredOrders(): any[] {
    return this.statusFilter === 'All'
      ? this.orders
      : this.orders.filter(order => order.status === this.statusFilter);
  }

  statusClass(status: string): string {
    return 'status-' + String(status || '').toLowerCase();
  }
}
