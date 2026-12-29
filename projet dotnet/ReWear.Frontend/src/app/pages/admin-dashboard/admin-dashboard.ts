import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AdminService } from '../../services/admin.service';
import { AdminOrders } from '../admin-orders/admin-orders';
import { AdminReports } from '../admin-reports/admin-reports';

interface RecentOrder {
  id: number;
  buyerName: string;
  orderDate: string;
  totalAmount: number;
  status: string;
}

interface RecentReport {
  id: number;
  reason: string;
  reporterName: string;
  status: string;
  createdAt: string;
}

interface AdminDashboardData {
  totalUsers: number;
  totalBuyers: number;
  totalSellers: number;
  totalAdmins: number;
  totalProducts: number;
  availableProducts: number;
  unavailableProducts: number;
  totalOrders: number;
  pendingOrders: number;
  totalReports: number;
  pendingReports: number;
  totalCategories: number;
  recentOrders: RecentOrder[];
  recentReports: RecentReport[];
}

interface AdminUser {
  id: number;
  fullName: string;
  email: string;
  phone?: string | null;
  role: 'Buyer' | 'Seller' | 'Admin';
  createdAt: string;
}

const EMPTY_USER_FORM = { fullName: '', email: '', phone: '', role: 'Buyer', password: '' };

const EMPTY_PRODUCT_FORM = {
  title: '',
  description: '',
  price: null as number | null,
  size: '',
  condition: 'Like New',
  imageUrl: '',
  categoryId: null as number | null,
  sellerId: null as number | null,
  isAvailable: true
};

type Tab = 'overview' | 'users' | 'products' | 'orders' | 'reports' | 'categories';

interface Stat {
  label: string;
  value: number;
  note?: string;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminOrders, AdminReports],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboard implements OnInit {

  readonly tabs: { id: Tab; label: string; icon: string; subtitle: string }[] = [
    { id: 'overview', label: 'Dashboard', icon: '⌂', subtitle: 'Your marketplace at a glance.' },
    { id: 'users', label: 'Users', icon: '♙', subtitle: 'Buyer, seller and admin accounts.' },
    { id: 'products', label: 'Products', icon: '▤', subtitle: 'Marketplace listings.' },
    { id: 'orders', label: 'Orders', icon: '♧', subtitle: 'Order activity.' },
    { id: 'reports', label: 'Reports', icon: '⚑', subtitle: 'Reports submitted by users.' },
    { id: 'categories', label: 'Categories', icon: '▧', subtitle: 'Product categories.' }
  ];

  activeTab: Tab = 'overview';
  dashboard: AdminDashboardData | null = null;
  loading = true;
  errorMessage = '';
  userName = 'Administrator';
  private currentUserId = 0;

  readonly roles = ['Buyer', 'Seller', 'Admin'];

  users: AdminUser[] = [];
  usersLoading = false;
  savingUser = false;
  deletingUserId: number | null = null;
  userSearch = '';
  userRoleFilter = 'All';
  userError = '';     // list, delete problems
  formError = '';     // add/edit problems
  successMessage = '';
  showUserForm = false;
  editingUserId: number | null = null;
  userForm = { ...EMPTY_USER_FORM };

  readonly sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'];
  readonly conditions = ['New', 'Like New', 'Good', 'Fair'];

  products: any[] = [];
  productsLoading = false;
  productSearch = '';
  productCategoryFilter: number | null = null;
  productAvailabilityFilter = 'All';
  productError = '';
  busyProductId: number | null = null;
  showProductForm = false;
  editingProductId: number | null = null;
  productForm = { ...EMPTY_PRODUCT_FORM };
  savingProduct = false;

  categories: any[] = [];
  categoriesLoading = false;
  categoryError = '';
  deletingCategoryId: number | null = null;
  showCategoryForm = false;
  editingCategory: any = null;
  categoryName = '';
  savingCategory = false;

  private messageTimer?: ReturnType<typeof setTimeout>;

  constructor(
    private router: Router,
    private adminService: AdminService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.readCurrentUser();
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';

    this.adminService.getDashboard()
      .pipe(finalize(() => {
        this.loading = false;
        // Refresh the view once the request has finished.
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: AdminDashboardData) => {
          this.dashboard = data;
        },
        error: (error: unknown) => {
          console.error('Admin dashboard error:', error);
          this.errorMessage =
            'Unable to load dashboard data. Please check that the API is running.';
        }
      });
  }

  refresh(): void {
    this.loadDashboard();
    this.loadTabData();
  }

  private loadTabData(): void {
    if (this.activeTab === 'users') {
      this.loadUsers();
    }

    if (this.activeTab === 'products') {
      this.loadProducts();
      this.loadCategories();
      this.loadUsers();   // needed for the seller list
    }

    if (this.activeTab === 'categories') {
      this.loadCategories();
    }
  }

  get currentTab() {
    return this.tabs.find(tab => tab.id === this.activeTab)!;
  }

  selectTab(tab: Tab): void {
    this.activeTab = tab;
    this.loadTabData();
    window.scrollTo(0, 0);
  }

  // Cards shown at the top of each tab
  get stats(): (Stat & { tab?: Tab })[] {
    const d = this.dashboard;

    if (!d) {
      return [];
    }

    switch (this.activeTab) {
      case 'overview':
        return [
          { label: 'Users', value: d.totalUsers, note: `${d.totalBuyers} buyers · ${d.totalSellers} sellers`, tab: 'users' },
          { label: 'Products', value: d.totalProducts, note: `${d.availableProducts} available`, tab: 'products' },
          { label: 'Orders', value: d.totalOrders, note: `${d.pendingOrders} pending`, tab: 'orders' },
          { label: 'Pending reports', value: d.pendingReports, note: `${d.totalReports} total`, tab: 'reports' }
        ];
      case 'users':
        return [
          { label: 'Total users', value: d.totalUsers },
          { label: 'Buyers', value: d.totalBuyers },
          { label: 'Sellers', value: d.totalSellers },
          { label: 'Administrators', value: d.totalAdmins }
        ];
      case 'products':
        return [
          { label: 'Total products', value: d.totalProducts },
          { label: 'Available', value: d.availableProducts },
          { label: 'Unavailable', value: d.unavailableProducts }
        ];
      case 'orders':
        return [
          { label: 'Total orders', value: d.totalOrders },
          { label: 'Pending', value: d.pendingOrders, note: 'Awaiting processing' }
        ];
      case 'reports':
        return [
          { label: 'Total reports', value: d.totalReports },
          { label: 'Pending', value: d.pendingReports, note: 'Awaiting review' }
        ];
      case 'categories':
        return [{ label: 'Total categories', value: d.totalCategories }];
    }
  }

  // ========== USERS ==========

  loadUsers(): void {
    this.usersLoading = true;
    this.userError = '';

    this.adminService.getUsers()
      .pipe(finalize(() => {
        this.usersLoading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: any) => {
          this.users = Array.isArray(data) ? data : [];
        },
        error: (error: any) => {
          console.error('Users loading error:', error);
          this.userError = error.error?.message || 'Unable to load users.';
        }
      });
  }

  get filteredUsers(): AdminUser[] {
    const search = this.userSearch.trim().toLowerCase();

    return this.users.filter(user =>
      `${user.fullName || ''} ${user.email || ''}`.toLowerCase().includes(search) &&
      (this.userRoleFilter === 'All' || user.role === this.userRoleFilter)
    );
  }

  isCurrentUser(id: number | null): boolean {
    return id !== null && id === this.currentUserId;
  }

  openUserForm(user?: AdminUser): void {
    this.editingUserId = user?.id ?? null;
    this.userForm = user
      ? { fullName: user.fullName, email: user.email, phone: user.phone || '', role: user.role, password: '' }
      : { ...EMPTY_USER_FORM };
    this.formError = '';
    this.successMessage = '';
    this.showUserForm = true;
  }

  closeUserForm(): void {
    if (!this.savingUser) {
      this.showUserForm = false;
    }
  }

  saveUser(): void {
    if (this.savingUser) return;

    const isEditing = this.editingUserId !== null;
    const fullName = this.userForm.fullName.trim();
    const email = this.userForm.email.trim();
    const password = this.userForm.password;

    this.formError = '';

    if (!fullName) {
      this.formError = 'Full name is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.formError = 'Please enter a valid email address.';
    } else if (!isEditing && !password.trim()) {
      this.formError = 'Password is required.';
    } else if (password && password.length < 8) {
      this.formError = 'Password must contain at least 8 characters.';
    }

    if (this.formError) return;

    const request: any = {
      fullName,
      email,
      phone: this.userForm.phone.trim(),
      role: this.userForm.role
    };

    if (password) {
      request.password = password;
    }

    this.savingUser = true;

    const operation = isEditing
      ? this.adminService.updateUser(this.editingUserId!, request)
      : this.adminService.addUser(request);

    operation
      .pipe(finalize(() => {
        this.savingUser = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: () => {
          this.showUserForm = false;
          this.showSuccess(isEditing ? 'User updated successfully.' : 'User added successfully.');
          this.loadUsers();
          this.loadDashboard();
        },
        error: (error: any) => {
          console.error('Saving user error:', error);
          this.formError = error.error?.message || error.error?.title ||
            'Unable to save this user. Please check the information.';
        }
      });
  }

  deleteUser(user: AdminUser): void {
    if (this.deletingUserId !== null || this.isCurrentUser(user.id)) return;

    if (!confirm(`Are you sure you want to delete ${user.fullName}?`)) return;

    this.deletingUserId = user.id;
    this.userError = '';

    this.adminService.deleteUser(user.id)
      .pipe(finalize(() => {
        this.deletingUserId = null;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: () => {
          this.showSuccess('User deleted successfully.');
          this.loadUsers();
          this.loadDashboard();
        },
        error: (error: any) => {
          console.error('Delete user error:', error);
          this.userError = error.error?.message ||
            'Unable to delete this user. The account may be linked to existing records.';
        }
      });
  }

  // ========== PRODUCTS ==========

  loadProducts(): void {
    this.productsLoading = true;
    this.productError = '';

    this.adminService.getProducts()
      .pipe(finalize(() => {
        this.productsLoading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: any) => {
          this.products = Array.isArray(data) ? data : [];
        },
        error: (error: any) => {
          console.error('Products loading error:', error);
          this.productError = error.error?.message || 'Unable to load products.';
        }
      });
  }

  get sellers(): AdminUser[] {
    return this.users.filter(user => user.role === 'Seller');
  }

  // The API may describe a category as an id, a name or an object.
  categoryIdOf(product: any): number | null {
    const name = this.categoryNameOf(product);

    return product.categoryId ?? product.category?.id ??
      this.categories.find(category => category.name === name)?.id ?? null;
  }

  categoryNameOf(product: any): string {
    return product.category?.name ?? product.categoryName ??
      (typeof product.category === 'string' ? product.category : undefined) ??
      this.categories.find(category => category.id === product.categoryId)?.name ?? '';
  }

  sellerNameOf(product: any): string {
    return product.sellerName ?? product.seller?.fullName ??
      this.users.find(user => user.id === product.sellerId)?.fullName ?? '—';
  }

  get filteredProducts(): any[] {
    const search = this.productSearch.trim().toLowerCase();

    return this.products.filter(product =>
      `${product.title || ''} ${this.sellerNameOf(product)}`.toLowerCase().includes(search) &&
      (this.productCategoryFilter === null || this.categoryIdOf(product) === this.productCategoryFilter) &&
      (this.productAvailabilityFilter === 'All' ||
        (product.isAvailable !== false) === (this.productAvailabilityFilter === 'Available'))
    );
  }

  // Keeps an existing value (a shoe size, for example) selectable while editing.
  withCurrent(options: string[], current: string): string[] {
    return current && !options.includes(current) ? [...options, current] : options;
  }

  openProductForm(product?: any): void {
    this.editingProductId = product?.id ?? null;
    this.productForm = product
      ? {
        title: product.title || '',
        description: product.description || '',
        price: product.price,
        size: product.size || '',
        condition: product.condition || '',
        imageUrl: product.imageUrl || '',
        categoryId: this.categoryIdOf(product),
        sellerId: product.sellerId ?? product.seller?.id ?? null,
        isAvailable: product.isAvailable !== false
      }
      : { ...EMPTY_PRODUCT_FORM };
    this.formError = '';
    this.successMessage = '';
    this.showProductForm = true;
  }

  closeProductForm(): void {
    if (!this.savingProduct) {
      this.showProductForm = false;
    }
  }

  saveProduct(): void {
    if (this.savingProduct) return;

    const form = this.productForm;
    const title = form.title.trim();
    const description = form.description.trim();
    const isEditing = this.editingProductId !== null;

    this.formError = '';

    if (!title || !description || !form.size || !form.condition ||
      form.categoryId === null || form.sellerId === null) {
      this.formError = 'Please complete all required fields.';
      return;
    }

    if (!form.price || form.price <= 0) {
      this.formError = 'Price must be greater than 0.';
      return;
    }

    const request = {
      ...form,
      title,
      description,
      price: Number(form.price),
      imageUrl: form.imageUrl.trim()
    };

    this.savingProduct = true;

    const operation = isEditing
      ? this.adminService.updateProduct(this.editingProductId!, { ...request, id: this.editingProductId })
      : this.adminService.addProduct(request);

    operation
      .pipe(finalize(() => {
        this.savingProduct = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: () => {
          this.showProductForm = false;
          this.showSuccess(isEditing ? 'Product updated successfully.' : 'Product added successfully.');
          this.loadProducts();
          this.loadDashboard();
        },
        error: (error: any) => {
          console.error('Saving product error:', error);
          this.formError = error.error?.message || error.error?.title || 'Unable to save this product.';
        }
      });
  }

  toggleAvailability(product: any): void {
    if (this.busyProductId !== null) return;

    const isAvailable = product.isAvailable === false;
    this.busyProductId = product.id;
    this.productError = '';

    this.adminService.updateProductAvailability(product.id, isAvailable)
      .pipe(finalize(() => {
        this.busyProductId = null;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: () => {
          product.isAvailable = isAvailable;
          this.showSuccess(isAvailable ? 'Product marked available.' : 'Product marked unavailable.');
          this.loadDashboard();
        },
        error: (error: any) => {
          console.error('Availability error:', error);
          this.productError = error.error?.message || 'Unable to change availability.';
        }
      });
  }

  deleteProduct(product: any): void {
    if (this.busyProductId !== null) return;

    if (!confirm(`Delete "${product.title}"? This cannot be undone.`)) return;

    this.busyProductId = product.id;
    this.productError = '';

    this.adminService.deleteProduct(product.id)
      .pipe(finalize(() => {
        this.busyProductId = null;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: () => {
          this.showSuccess('Product deleted successfully.');
          this.loadProducts();
          this.loadDashboard();
        },
        error: (error: any) => {
          console.error('Delete product error:', error);
          this.productError = error.error?.message ||
            'Unable to delete this product. It may be part of an order.';
        }
      });
  }

  // ========== CATEGORIES ==========

  loadCategories(): void {
    this.categoriesLoading = true;
    this.categoryError = '';

    this.adminService.getCategories()
      .pipe(finalize(() => {
        this.categoriesLoading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: any) => {
          this.categories = Array.isArray(data) ? data : [];
        },
        error: (error: any) => {
          console.error('Categories loading error:', error);
          this.categoryError = error.error?.message || 'Unable to load categories.';
        }
      });
  }

  openCategoryForm(category?: any): void {
    this.editingCategory = category ?? null;
    this.categoryName = category?.name ?? '';
    this.formError = '';
    this.successMessage = '';
    this.showCategoryForm = true;
  }

  closeCategoryForm(): void {
    if (!this.savingCategory) {
      this.showCategoryForm = false;
    }
  }

  saveCategory(): void {
    if (this.savingCategory) return;

    const name = this.categoryName.trim();
    const current = this.editingCategory;

    this.formError = '';

    if (!name) {
      this.formError = 'Category name is required.';
      return;
    }

    this.savingCategory = true;

    // Spreading the original keeps any other fields the category has.
    const operation = current
      ? this.adminService.updateCategory(current.id, { ...current, name })
      : this.adminService.addCategory({ name });

    operation
      .pipe(finalize(() => {
        this.savingCategory = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: () => {
          this.showCategoryForm = false;
          this.showSuccess(current ? 'Category updated successfully.' : 'Category added successfully.');
          this.loadCategories();
          this.loadDashboard();
        },
        error: (error: any) => {
          console.error('Saving category error:', error);
          this.formError = error.error?.message || error.error?.title || 'Unable to save this category.';
        }
      });
  }

  deleteCategory(category: any): void {
    if (this.deletingCategoryId !== null) return;

    if (!confirm(`Delete the category "${category.name}"?`)) return;

    this.deletingCategoryId = category.id;
    this.categoryError = '';

    this.adminService.deleteCategory(category.id)
      .pipe(finalize(() => {
        this.deletingCategoryId = null;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: () => {
          this.showSuccess('Category deleted successfully.');
          this.loadCategories();
          this.loadDashboard();
        },
        error: (error: any) => {
          console.error('Delete category error:', error);
          this.categoryError = error.error?.message ||
            'Unable to delete this category. Products may still be using it.';
        }
      });
  }

  private showSuccess(message: string): void {
    clearTimeout(this.messageTimer);
    this.successMessage = message;
    this.messageTimer = setTimeout(() => {
      this.successMessage = '';
      this.cdr.detectChanges();
    }, 4000);
  }

  statusClass(status: string): string {
    return 'status-' + String(status || '').toLowerCase();
  }

  logout(): void {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
    window.location.href = '/';   // back to the sign-in page
  }

  private readCurrentUser(): void {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      this.userName = user.fullName || user.name || 'Administrator';
      this.currentUserId = Number(user.userId) || 0;
    } catch (error) {
      console.error('Unable to read admin information:', error);
    }
  }
}
