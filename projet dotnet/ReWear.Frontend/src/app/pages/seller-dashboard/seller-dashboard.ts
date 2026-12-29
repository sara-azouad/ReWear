import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';

import { ProductsService } from '../../services/products.service';
import { OrdersService } from '../../services/orders.service';
import { Messages } from '../messages/messages';

export type Tab =
  'messages' |
  'overview' | 'products' | 'orders' | 'sales' | 'notifications' | 'account' | 'help';

const STATUS_COLORS: Record<string, string> = {
  Pending: '#D6A64F',
  Accepted: '#5B8DB8',
  Shipped: '#8874B8',
  Delivered: '#285A45',
  Rejected: '#C76B65'
};

@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, Messages],
  templateUrl: './seller-dashboard.html',
  styleUrl: './seller-dashboard.css'
})
export class SellerDashboard implements OnInit {

  private accountUrl = 'https://localhost:7012/api/account';

  // Navigation
  activeTab: Tab = 'overview';

  readonly tabs: { id: Tab; label: string; icon: string; subtitle: string }[] = [
    { id: 'overview', label: 'Dashboard', icon: '⌂', subtitle: 'Your shop at a glance.' },
    { id: 'products', label: 'My Products', icon: '▣', subtitle: 'The items you have listed on ReWear.' },
    { id: 'orders', label: 'My Orders', icon: '▤', subtitle: 'Manage orders placed for your products.' },
    { id: 'messages', label: 'Messages', icon: '✉', subtitle: 'Chat with your buyers.' },
    { id: 'sales', label: 'Sales', icon: '▥', subtitle: 'Revenue and performance.' },
    { id: 'notifications', label: 'Notifications', icon: '♧', subtitle: 'Activity related to your orders.' },
    { id: 'account', label: 'My Account', icon: '♙', subtitle: 'Your profile and security.' },
    { id: 'help', label: 'Help & Support', icon: '?', subtitle: 'How to manage your shop.' }
  ];

  // Filters
  productSearch = '';
  categoryFilter: number | null = null;
  orderFilter = 'All';

  formError = '';
  private toastTimer?: ReturnType<typeof setTimeout>;

  products: any[] = [];
  categories: any[] = [];
  orders: any[] = [];
  messageContact: any = null;   // buyer opened from an order

  sellerId = 0;

  // Seller profile
  profile: any = {
    id: 0,
    fullName: '',
    email: '',
    phone: '',
    role: 'Seller',
    createdAt: null
  };

  profileForm: any = {
    fullName: '',
    email: '',
    phone: ''
  };

  passwordForm = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  loading = false;
  ordersLoading = false;
  saving = false;
  profileLoading = false;
  profileSaving = false;
  passwordSaving = false;

  updatingOrderId: number | null = null;

  showProductForm = false;
  isEditMode = false;
  editingProductId: number | null = null;

  isEditingProfile = false;
  showPasswordForm = false;

  error = '';
  success = '';
  orderErrorMessage = '';
  profileError = '';
  passwordError = '';

  orderStatuses = [
    'Pending',
    'Accepted',
    'Rejected',
    'Shipped',
    'Delivered'
  ];

  productForm: any = this.createEmptyForm();

  constructor(
    private productsService: ProductsService,
    private ordersService: OrdersService,
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    const userData = localStorage.getItem('user');

    if (!userData) {
      this.router.navigate(['/']);
      return;
    }

    try {
      const user = JSON.parse(userData);
      this.sellerId = Number(user.userId);

      if (!this.sellerId || this.sellerId <= 0) {
        this.router.navigate(['/']);
        return;
      }

      // Show cached login information immediately.
      this.profile.fullName = user.fullName || '';
      this.profile.email = user.email || '';
      this.profile.role = user.role || 'Seller';

      this.loadProfile();
      this.loadProducts();
      this.loadCategories();
      this.loadOrders();

    } catch (error) {
      console.error('User information error:', error);
      this.router.navigate(['/']);
    }
  }

  // ==========================================
  // NAVIGATION AND MESSAGES
  // ==========================================

  get currentTab() {
    return this.tabs.find(tab => tab.id === this.activeTab)!;
  }

  selectTab(tab: Tab): void {
    this.activeTab = tab;
    this.clearMessages();
    window.scrollTo(0, 0);
  }

  showSuccess(message: string): void {
    clearTimeout(this.toastTimer);
    this.success = message;
    this.toastTimer = setTimeout(() => {
      this.success = '';
      this.cdr.detectChanges();
    }, 4000);
  }

  // ==========================================
  // PROFILE
  // ==========================================

  loadProfile(): void {
    this.profileLoading = true;
    this.profileError = '';

    this.http.get<any>(`${this.accountUrl}/${this.sellerId}`)
      .pipe(finalize(() => {
        this.profileLoading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: any) => {
          this.profile = {
            id: data.id,
            fullName: data.fullName || '',
            email: data.email || '',
            phone: data.phone || '',
            role: data.role || 'Seller',
            createdAt: data.createdAt || null
          };

          this.profileForm = {
            fullName: this.profile.fullName,
            email: this.profile.email,
            phone: this.profile.phone
          };

          this.updateLocalUser();
        },
        error: (err: any) => {
          console.error('Profile loading error:', err);
          this.profileError =
            err.error?.message || 'Unable to load your profile.';
        }
      });
  }

  get avatarLetter(): string {
    return this.profile.fullName?.trim()?.charAt(0)?.toUpperCase() || 'S';
  }

  startEditingProfile(): void {
    this.profileForm = {
      fullName: this.profile.fullName,
      email: this.profile.email,
      phone: this.profile.phone
    };

    this.isEditingProfile = true;
    this.profileError = '';
  }

  cancelEditingProfile(): void {
    this.isEditingProfile = false;

    this.profileForm = {
      fullName: this.profile.fullName,
      email: this.profile.email,
      phone: this.profile.phone
    };
  }

  saveProfile(): void {
    this.profileError = '';

    const fullName = this.profileForm.fullName?.trim();
    const email = this.profileForm.email?.trim();
    const phone = this.profileForm.phone?.trim() || '';

    if (!fullName || !email) {
      this.profileError = 'Full name and email are required.';
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      this.profileError = 'Please enter a valid email address.';
      return;
    }

    this.profileSaving = true;

    const requestBody = {
      fullName,
      email,
      phone
    };

    this.http.put<any>(
      `${this.accountUrl}/${this.sellerId}`,
      requestBody
    )
      .pipe(finalize(() => {
        this.profileSaving = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (response: any) => {
          this.profile = {
            ...this.profile,
            fullName,
            email,
            phone
          };

          this.profileForm = {
            fullName,
            email,
            phone
          };

          this.updateLocalUser();

          this.isEditingProfile = false;
          this.showSuccess(response?.message || 'Profile updated successfully!');
        },
        error: (err: any) => {
          console.error('Profile update error:', err);
          this.profileError =
            err.error?.message || 'Unable to update your profile.';
        }
      });
  }

  updateLocalUser(): void {
    const userData = localStorage.getItem('user');

    if (!userData) {
      return;
    }

    try {
      const user = JSON.parse(userData);

      user.fullName = this.profile.fullName;
      user.email = this.profile.email;

      localStorage.setItem('user', JSON.stringify(user));
    } catch (err) {
      console.error('Unable to update local user information:', err);
    }
  }

  // ==========================================
  // CHANGE PASSWORD
  // ==========================================

  openPasswordForm(): void {
    this.passwordForm = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };

    this.passwordError = '';
    this.showPasswordForm = true;
  }

  closePasswordForm(): void {
    this.showPasswordForm = false;

    this.passwordForm = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };
  }

  changePassword(): void {
    this.passwordError = '';

    const currentPassword = this.passwordForm.currentPassword;
    const newPassword = this.passwordForm.newPassword;
    const confirmPassword = this.passwordForm.confirmPassword;

    if (!currentPassword || !newPassword || !confirmPassword) {
      this.passwordError = 'Please complete all password fields.';
      return;
    }

    if (newPassword.length < 8) {
      this.passwordError =
        'Your new password must contain at least 8 characters.';
      return;
    }

    if (newPassword !== confirmPassword) {
      this.passwordError = 'The new passwords do not match.';
      return;
    }

    if (currentPassword === newPassword) {
      this.passwordError =
        'Your new password must be different from your current password.';
      return;
    }

    this.passwordSaving = true;

    this.http.post<any>(
      `${this.accountUrl}/${this.sellerId}/change-password`,
      {
        currentPassword,
        newPassword
      }
    )
      .pipe(finalize(() => {
        this.passwordSaving = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (response: any) => {
          this.passwordForm = {
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
          };

          this.showPasswordForm = false;
          this.showSuccess(response?.message || 'Your password was changed successfully!');
        },
        error: (err: any) => {
          console.error('Password change error:', err);
          this.passwordError =
            err.error?.message || 'Unable to change your password.';
        }
      });
  }

  // ==========================================
  // NOTIFICATIONS
  // ==========================================

  get notifications(): any[] {
    return this.recentOrders
      .map(order => ({
        id: order.orderId,
        title: `Order #${order.orderId}`,
        message: `Order from ${order.buyerName || 'a customer'} is ${String(order.status || 'Pending').toLowerCase()}.`,
        status: order.status,
        date: order.orderDate
      }));
  }

  get notificationCount(): number {
    return this.orders.filter(order =>
      ['pending', 'accepted'].includes(
        String(order.status || '').toLowerCase()
      )
    ).length;
  }

  // ==========================================
  // PRODUCTS
  // ==========================================

  createEmptyForm(): any {
    return {
      title: '',
      description: '',
      price: null,
      size: '',
      condition: 'Like New',
      imageUrl: '',
      categoryId: null,
      sellerId: this.sellerId
    };
  }

  loadProducts(): void {
    this.loading = true;
    this.error = '';

    this.productsService.getSellerProducts(this.sellerId)
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: any) => {
          this.products = Array.isArray(data) ? data : [];
        },
        error: (err: any) => {
          console.error('Products loading error:', err);
          this.error = 'Unable to load your products.';
        }
      });
  }

  loadCategories(): void {
    this.productsService.getCategories().subscribe({
      next: (data: any) => {
        this.categories = Array.isArray(data) ? data : [];
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Categories loading error:', err);
      }
    });
  }

  openAddForm(): void {
    this.isEditMode = false;
    this.editingProductId = null;
    this.productForm = this.createEmptyForm();
    this.showProductForm = true;
    this.formError = '';
    this.clearMessages();
  }

  openEditForm(product: any): void {
    this.isEditMode = true;
    this.editingProductId = product.id;

    this.productForm = {
      title: product.title,
      description: product.description,
      price: product.price,
      size: product.size,
      condition: product.condition,
      imageUrl: product.imageUrl || '',
      categoryId: product.categoryId,
      sellerId: this.sellerId
    };

    this.showProductForm = true;
    this.formError = '';
    this.clearMessages();
  }

  closeProductForm(): void {
    this.showProductForm = false;
    this.productForm = this.createEmptyForm();
    this.editingProductId = null;
  }

  saveProduct(): void {
    this.clearMessages();
    this.formError = '';

    if (
      !this.productForm.title?.trim() ||
      !this.productForm.description?.trim() ||
      !this.productForm.price ||
      this.productForm.price <= 0 ||
      !this.productForm.size ||
      !this.productForm.condition ||
      !this.productForm.categoryId
    ) {
      this.formError = 'Please complete all required product fields.';
      return;
    }

    this.saving = true;

    const productData = {
      ...this.productForm,
      title: this.productForm.title.trim(),
      description: this.productForm.description.trim(),
      price: Number(this.productForm.price),
      categoryId: Number(this.productForm.categoryId),
      sellerId: this.sellerId
    };

    const request = this.isEditMode
      ? this.productsService.updateProduct({
        ...productData,
        id: this.editingProductId
      })
      : this.productsService.addProduct(productData);

    request.pipe(finalize(() => {
      this.saving = false;
      this.cdr.detectChanges();
    })).subscribe({
      next: () => {
        this.showSuccess(this.isEditMode
          ? 'Product updated successfully!'
          : 'Product added successfully!');

        this.closeProductForm();
        this.loadProducts();
      },
      error: (err: any) => {
        console.error('Saving product error:', err);
        this.formError = err.error?.message || 'Unable to save the product.';
      }
    });
  }

  deleteProduct(product: any): void {
    if (!confirm(`Are you sure you want to delete "${product.title}"?`)) {
      return;
    }

    this.clearMessages();

    this.productsService.deleteProduct(product.id, this.sellerId)
      .subscribe({
        next: () => {
          this.showSuccess('Product deleted successfully!');
          this.loadProducts();
        },
        error: (err: any) => {
          console.error('Delete product error:', err);
          this.error = err.error?.message || 'Unable to delete the product.';
          this.cdr.detectChanges();
        }
      });
  }

  // ==========================================
  // ORDERS
  // ==========================================

  loadOrders(): void {
    this.ordersLoading = true;
    this.orderErrorMessage = '';

    this.ordersService.getSellerOrders(this.sellerId)
      .pipe(finalize(() => {
        this.ordersLoading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: any) => {
          this.orders = Array.isArray(data)
            ? data.map((order: any) => ({
              ...order,
              newStatus: order.status
            }))
            : [];
        },
        error: (err: any) => {
          console.error('Orders loading error:', err);
          this.orderErrorMessage = 'Unable to load your orders.';
        }
      });
  }

  contactBuyer(order: any): void {
    this.messageContact = { id: order.buyerId, fullName: order.buyerName };
    this.selectTab('messages');
  }

  updateOrderStatus(order: any): void {
    if (!order.newStatus || order.newStatus === order.status) {
      return;
    }

    this.updatingOrderId = order.orderId;
    this.clearMessages();

    this.ordersService.updateOrderStatus(
      order.orderId,
      this.sellerId,
      order.newStatus
    )
      .pipe(finalize(() => {
        this.updatingOrderId = null;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: () => {
          order.status = order.newStatus;
          this.showSuccess('Order status updated successfully!');
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          console.error('Order status update error:', err);
          this.error =
            err.error?.message || 'Unable to update the order status.';
          order.newStatus = order.status;
        }
      });
  }

  // ==========================================
  // FILTERED LISTS
  // ==========================================

  get filteredProducts(): any[] {
    const search = this.productSearch.trim().toLowerCase();

    return this.products.filter(product =>
      (!search || String(product.title || '').toLowerCase().includes(search)) &&
      (this.categoryFilter === null || product.categoryId === this.categoryFilter)
    );
  }

  get filteredOrders(): any[] {
    return this.orderFilter === 'All'
      ? this.recentOrders
      : this.recentOrders.filter(order => this.hasStatus(order, this.orderFilter));
  }

  get recentOrders(): any[] {
    return this.orders.slice().sort((a, b) =>
      new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
    );
  }

  countByStatus(status: string): number {
    return this.orders.filter(order => this.hasStatus(order, status)).length;
  }

  statusClass(status: string): string {
    return 'status-' + String(status || '').toLowerCase();
  }

  private hasStatus(order: any, status: string): boolean {
    return String(order.status || '').toLowerCase() === status.toLowerCase();
  }

  // ==========================================
  // NUMERICAL STATISTICS
  // ==========================================

  get totalProducts(): number {
    return this.products.length;
  }

  get activeProducts(): number {
    return this.products.filter(
      product => product.isAvailable === true
    ).length;
  }

  get unavailableProducts(): number {
    return this.totalProducts - this.activeProducts;
  }

  get totalOrders(): number {
    return this.orders.length;
  }

  get pendingOrders(): number {
    return this.countByStatus('Pending');
  }

  get completedOrders(): number {
    return this.countByStatus('Delivered');
  }

  get totalRevenue(): number {
    return this.orders
      .filter(order => order.status?.toLowerCase() === 'delivered')
      .reduce(
        (total, order) => total + Number(order.totalAmount || 0),
        0
      );
  }

  get averageOrderValue(): number {
    return this.completedOrders > 0
      ? this.totalRevenue / this.completedOrders
      : 0;
  }

  // ==========================================
  // ORDER STATUS DONUT CHART
  // ==========================================

  get orderStatusSegments(): any[] {
    return Object.entries(STATUS_COLORS).map(([name, color]) => {
      const count = this.countByStatus(name);

      return {
        name,
        color,
        count,
        percentage: this.totalOrders > 0 ? (count / this.totalOrders) * 100 : 0
      };
    });
  }

  get orderStatusGradient(): string {
    if (this.totalOrders === 0) {
      return 'conic-gradient(#e8edf1 0deg 360deg)';
    }

    let currentAngle = 0;

    const gradients = this.orderStatusSegments.map(segment => {
      const angle = segment.percentage * 3.6;
      const start = currentAngle;
      const end = currentAngle + angle;

      currentAngle = end;

      return `${segment.color} ${start}deg ${end}deg`;
    });

    return `conic-gradient(${gradients.join(', ')})`;
  }

  // ==========================================
  // MONTHLY REVENUE BAR CHART
  // ==========================================

  get monthlyRevenueStats(): any[] {
    const result: any[] = [];
    const today = new Date();

    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(
        today.getFullYear(),
        today.getMonth() - i,
        1
      );

      const year = monthDate.getFullYear();
      const month = monthDate.getMonth();

      const revenue = this.orders
        .filter(order => {
          if (order.status?.toLowerCase() !== 'delivered') {
            return false;
          }

          const orderDate = new Date(order.orderDate);

          return (
            !isNaN(orderDate.getTime()) &&
            orderDate.getFullYear() === year &&
            orderDate.getMonth() === month
          );
        })
        .reduce(
          (total, order) => total + Number(order.totalAmount || 0),
          0
        );

      result.push({
        label: monthDate.toLocaleDateString('en-US', {
          month: 'short'
        }),
        revenue
      });
    }

    const maximum = Math.max(
      ...result.map(item => item.revenue),
      0
    );

    return result.map(item => ({
      ...item,
      barHeight: maximum > 0
        ? (item.revenue / maximum) * 100
        : 0
    }));
  }

  // ==========================================
  // PRODUCT AVAILABILITY CIRCULAR CHART
  // ==========================================

  get productAvailabilityPercent(): number {
    if (this.totalProducts === 0) {
      return 0;
    }

    return Math.round(
      (this.activeProducts / this.totalProducts) * 100
    );
  }

  // ==========================================
  // GENERAL
  // ==========================================

  clearMessages(): void {
    this.error = '';
    this.success = '';
  }

  logout(): void {
    localStorage.removeItem('user');
    this.router.navigate(['/']).then(() => {
      window.location.reload();
    });
  }
}
