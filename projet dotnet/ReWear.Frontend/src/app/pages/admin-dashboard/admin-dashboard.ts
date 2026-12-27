import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AdminService } from '../../services/admin.service';

type Tab = 'overview' | 'users' | 'products' | 'orders' | 'reports' | 'categories';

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
  recentOrders: any[];
  recentReports: any[];
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboard implements OnInit {
  readonly tabs: { id: Tab; label: string; icon: string; subtitle: string }[] = [
    { id: 'overview', label: 'Dashboard', icon: '⌂', subtitle: 'Your marketplace at a glance.' },
    { id: 'users', label: 'Users', icon: '♙', subtitle: 'Manage buyer, seller and admin accounts.' },
    { id: 'products', label: 'Products', icon: '▤', subtitle: 'Manage marketplace listings.' },
    { id: 'orders', label: 'Orders', icon: '♧', subtitle: 'Monitor marketplace orders.' },
    { id: 'reports', label: 'Reports', icon: '⚑', subtitle: 'Monitor reports submitted by users.' },
    { id: 'categories', label: 'Categories', icon: '▧', subtitle: 'Organize your product categories.' }
  ];

  activeTab: Tab = 'overview';
  dashboard: AdminDashboardData | null = null;

  products: any[] = [];
  users: any[] = [];
  categories: any[] = [];

  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  userName = 'Administrator';
  searchText = '';
  userRoleFilter = 'All';
  productFilter = 'All';

  showProductForm = false;
  editingProductId: number | null = null;

  productForm: any = this.emptyProduct();

  showCategoryForm = false;
  editingCategoryId: number | null = null;

  categoryForm = {
    name: '',
    description: ''
  };

  constructor(
    private router: Router,
    private adminService: AdminService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.readUserName();
    this.loadDashboard();
  }

  get currentTab() {
    return this.tabs.find(tab => tab.id === this.activeTab)!;
  }

  get filteredUsers(): any[] {
    return this.users.filter(user => {
      const search = this.searchText.toLowerCase();

      const matchesSearch =
        (user.fullName || '').toLowerCase().includes(search) ||
        (user.email || '').toLowerCase().includes(search);

      const matchesRole =
        this.userRoleFilter === 'All' || user.role === this.userRoleFilter;

      return matchesSearch && matchesRole;
    });
  }

  get filteredProducts(): any[] {
    return this.products.filter(product => {
      const search = this.searchText.toLowerCase();

      const matchesSearch =
        (product.title || '').toLowerCase().includes(search) ||
        (product.sellerName || '').toLowerCase().includes(search) ||
        (product.categoryName || '').toLowerCase().includes(search);

      const matchesStatus =
        this.productFilter === 'All' ||
        (this.productFilter === 'Available' && product.isAvailable) ||
        (this.productFilter === 'Unavailable' && !product.isAvailable);

      return matchesSearch && matchesStatus;
    });
  }

  get stats(): any[] {
    if (!this.dashboard) return [];

    const d = this.dashboard;

    switch (this.activeTab) {
      case 'users':
        return [
          { label: 'Total users', value: d.totalUsers, note: 'All accounts' },
          { label: 'Buyers', value: d.totalBuyers, note: 'Customer accounts' },
          { label: 'Sellers', value: d.totalSellers, note: 'Seller accounts' },
          { label: 'Administrators', value: d.totalAdmins, note: 'Admin accounts' }
        ];

      case 'products':
        return [
          { label: 'Total products', value: d.totalProducts, note: 'All listings' },
          { label: 'Available', value: d.availableProducts, note: 'Visible listings' },
          { label: 'Unavailable', value: d.unavailableProducts, note: 'Inactive listings' }
        ];

      case 'orders':
        return [
          { label: 'Total orders', value: d.totalOrders, note: 'All orders' },
          { label: 'Pending orders', value: d.pendingOrders, note: 'Awaiting processing' }
        ];

      case 'reports':
        return [
          { label: 'Total reports', value: d.totalReports, note: 'All submitted reports' },
          { label: 'Pending reports', value: d.pendingReports, note: 'Awaiting review' }
        ];

      case 'categories':
        return [
          { label: 'Total categories', value: d.totalCategories, note: 'Product categories' }
        ];

      default:
        return [
          { label: 'Users', value: d.totalUsers, note: `${d.totalBuyers} buyers · ${d.totalSellers} sellers` },
          { label: 'Products', value: d.totalProducts, note: `${d.availableProducts} available` },
          { label: 'Orders', value: d.totalOrders, note: `${d.pendingOrders} pending` },
          { label: 'Pending reports', value: d.pendingReports, note: `From ${d.totalReports} reports` }
        ];
    }
  }

  selectTab(tab: Tab): void {
    this.activeTab = tab;
    this.searchText = '';
    this.errorMessage = '';
    this.successMessage = '';

    if (tab === 'users') this.loadUsers();
    if (tab === 'products') {
      this.loadProducts();
      this.loadCategories();
    }
    if (tab === 'categories') this.loadCategories();

    window.scrollTo(0, 0);
  }

  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';

    this.adminService.getDashboard()
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: data => this.dashboard = data,
        error: error => {
          console.error(error);
          this.errorMessage = 'Unable to load dashboard data. Check that the API is running.';
        }
      });
  }

  refresh(): void {
    this.loadDashboard();

    if (this.activeTab === 'users') this.loadUsers();
    if (this.activeTab === 'products') this.loadProducts();
    if (this.activeTab === 'categories') this.loadCategories();
  }

  loadUsers(): void {
    this.adminService.getUsers().subscribe({
      next: data => this.users = data,
      error: error => this.showError(error, 'Unable to load users.')
    });
  }

  loadProducts(): void {
    this.adminService.getProducts().subscribe({
      next: data => this.products = data,
      error: error => this.showError(error, 'Unable to load products.')
    });
  }

  loadCategories(): void {
    this.adminService.getCategories().subscribe({
      next: data => this.categories = data,
      error: error => this.showError(error, 'Unable to load categories.')
    });
  }

  // ==========================================
  // PRODUCT FORM
  // ==========================================

  private emptyProduct(): any {
    return {
      title: '',
      description: '',
      price: 0,
      size: '',
      condition: 'Good',
      imageUrl: '',
      categoryId: 0,
      sellerId: 0,
      isAvailable: true
    };
  }

  openAddProduct(): void {
    this.editingProductId = null;
    this.productForm = this.emptyProduct();
    this.showProductForm = true;
    this.loadCategories();
    this.loadUsers();
  }

  openEditProduct(product: any): void {
    this.editingProductId = product.id;
    this.productForm = {
      title: product.title,
      description: product.description,
      price: product.price,
      size: product.size,
      condition: product.condition,
      imageUrl: product.imageUrl || '',
      categoryId: product.categoryId,
      sellerId: product.sellerId,
      isAvailable: product.isAvailable
    };
    this.showProductForm = true;
    this.loadCategories();
    this.loadUsers();
  }

  closeProductForm(): void {
    this.showProductForm = false;
    this.editingProductId = null;
  }

  saveProduct(): void {
    if (!this.productForm.title.trim() ||
      !this.productForm.description.trim() ||
      !this.productForm.size.trim() ||
      !this.productForm.categoryId ||
      !this.productForm.sellerId ||
      this.productForm.price <= 0) {
      this.errorMessage = 'Please complete all required product fields.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    const request = this.editingProductId
      ? this.adminService.updateProduct(this.editingProductId, this.productForm)
      : this.adminService.addProduct(this.productForm);

    request.pipe(finalize(() => this.saving = false))
      .subscribe({
        next: () => {
          this.closeProductForm();
          this.successMessage = 'Product saved successfully.';
          this.loadProducts();
          this.loadDashboard();
        },
        error: error => this.showError(error, 'Unable to save product.')
      });
  }

  deleteProduct(product: any): void {
    if (!confirm(`Delete "${product.title}"?`)) return;

    this.adminService.deleteProduct(product.id).subscribe({
      next: () => {
        this.successMessage = 'Product deleted successfully.';
        this.loadProducts();
        this.loadDashboard();
      },
      error: error => this.showError(error, 'Unable to delete product.')
    });
  }

  toggleProductAvailability(product: any): void {
    this.adminService.updateProductAvailability(
      product.id, !product.isAvailable
    ).subscribe({
      next: () => {
        this.successMessage = 'Product availability updated.';
        this.loadProducts();
        this.loadDashboard();
      },
      error: error => this.showError(error, 'Unable to update availability.')
    });
  }

  // ==========================================
  // CATEGORY FORM
  // ==========================================

  openAddCategory(): void {
    this.editingCategoryId = null;
    this.categoryForm = { name: '', description: '' };
    this.showCategoryForm = true;
  }

  openEditCategory(category: any): void {
    this.editingCategoryId = category.id;
    this.categoryForm = {
      name: category.name,
      description: category.description || ''
    };
    this.showCategoryForm = true;
  }

  closeCategoryForm(): void {
    this.showCategoryForm = false;
    this.editingCategoryId = null;
  }

  saveCategory(): void {
    if (!this.categoryForm.name.trim()) {
      this.errorMessage = 'Category name is required.';
      return;
    }

    this.saving = true;

    const request = this.editingCategoryId
      ? this.adminService.updateCategory(this.editingCategoryId, this.categoryForm)
      : this.adminService.addCategory(this.categoryForm);

    request.pipe(finalize(() => this.saving = false))
      .subscribe({
        next: () => {
          this.closeCategoryForm();
          this.successMessage = 'Category saved successfully.';
          this.loadCategories();
          this.loadDashboard();
        },
        error: error => this.showError(error, 'Unable to save category.')
      });
  }

  deleteCategory(category: any): void {
    if (!confirm(`Delete category "${category.name}"?`)) return;

    this.adminService.deleteCategory(category.id).subscribe({
      next: () => {
        this.successMessage = 'Category deleted successfully.';
        this.loadCategories();
        this.loadDashboard();
      },
      error: error => this.showError(error, 'Unable to delete category.')
    });
  }

  // ==========================================
  // HELPERS
  // ==========================================

  get sellers(): any[] {
    return this.users.filter(user => user.role === 'Seller');
  }

  statusClass(status: string): string {
    return 'status-' + String(status || '').toLowerCase();
  }

  private showError(error: any, fallback: string): void {
    console.error(error);
    this.errorMessage = error?.error?.message || fallback;
  }

  private readUserName(): void {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      this.userName = user?.fullName || 'Administrator';
    } catch {
      this.userName = 'Administrator';
    }
  }

  logout(): void {
    localStorage.removeItem('user');
    this.router.navigate(['/']).then(() => window.location.reload());
  }
}
