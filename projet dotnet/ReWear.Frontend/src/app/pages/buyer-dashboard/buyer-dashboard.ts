import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { ProductsService } from '../../services/products.service';
import { BuyerCartService } from '../../services/buyer-cart.service';
import { BuyerFavoritesService } from '../../services/buyer-favorites.service';

interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  size: string;
  condition: string;
  imageUrl: string;
  category: string;
  sellerName: string;
  sellerId: number;
}

@Component({
  selector: 'app-buyer-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './buyer-dashboard.html',
  styleUrl: './buyer-dashboard.css'
})
export class BuyerDashboard implements OnInit {

  readonly navLinks = [
    { path: '/buyer-dashboard', label: 'Dashboard', icon: '⌂' },
    { path: '/buyer-cart', label: 'My Cart', icon: '🛒' },
    { path: '/buyer-favorites', label: 'My Favorites', icon: '♡' },
    { path: '/buyer-orders', label: 'My Orders', icon: '▤' },
    { path: '/buyer-messages', label: 'My Messages', icon: '✉' },
    { path: '/buyer-profile', label: 'My Profile', icon: '♙' }
  ];

  products: Product[] = [];
  categories: string[] = ['All', 'Clothing', 'Shoes', 'Bags', 'Accessories'];

  loading = true;
  errorMessage = '';
  searchTerm = '';
  selectedCategory = 'All';
  sortBy: 'latest' | 'low' | 'high' = 'latest';

  userName = 'Buyer';
  cartCount = 0;
  successMessage = '';
  private messageTimer?: ReturnType<typeof setTimeout>;

  constructor(
    private router: Router,
    private productsService: ProductsService,
    private cartService: BuyerCartService,
    private favoritesService: BuyerFavoritesService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.userName = this.readUserName();
    this.loadCategories();
    this.loadProducts();
    this.updateCartCount();
  }

  loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';

    this.productsService.getAvailableProducts()
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data: any) => {
          // The API may send the category as text or as an object.
          this.products = (Array.isArray(data) ? data : []).map((product: any) => ({
            ...product,
            category: product.category?.name ?? product.category ?? ''
          }));
        },
        error: (error: unknown) => {
          console.error('Error loading products:', error);
          this.errorMessage = 'Unable to load products. Please try again.';
        }
      });
  }

  // Keeps the default list if the request fails.
  loadCategories(): void {
    this.productsService.getCategories().subscribe({
      next: (data: any) => {
        if (Array.isArray(data) && data.length > 0) {
          this.categories = ['All', ...data.map((category: any) => category.name)];
          this.cdr.detectChanges();
        }
      },
      error: (error: unknown) => console.error('Error loading categories:', error)
    });
  }

  get filteredProducts(): Product[] {
    const search = this.searchTerm.toLowerCase().trim();

    const matches = this.products.filter(product =>
      `${product.title || ''} ${product.category}`.toLowerCase().includes(search) &&
      (this.selectedCategory === 'All' || product.category === this.selectedCategory)
    );

    if (this.sortBy === 'latest') {
      return matches;
    }

    const direction = this.sortBy === 'low' ? 1 : -1;
    return matches.sort((a, b) => (a.price - b.price) * direction);
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = 'All';
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product);
    this.updateCartCount();

    clearTimeout(this.messageTimer);
    this.successMessage = `${product.title} added to cart!`;
    this.messageTimer = setTimeout(() => {
      this.successMessage = '';
      this.cdr.detectChanges();
    }, 3000);
  }

  addToFavorites(product: Product): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    this.favoritesService.addFavorite(user.userId, product.id).subscribe({
      next: () => this.showMessage(`${product.title} added to favorites!`),
      error: (error: any) =>
        this.showMessage(error.error?.message || 'Unable to add this favorite.')
    });
  }

  private showMessage(message: string): void {
    clearTimeout(this.messageTimer);
    this.successMessage = message;
    this.cdr.detectChanges();
    this.messageTimer = setTimeout(() => {
      this.successMessage = '';
      this.cdr.detectChanges();
    }, 3000);
  }

  updateCartCount(): void {
    this.cartCount = this.cartService.getCartCount();
  }

  viewProduct(product: Product): void {
    this.router.navigate(['/buyer/product', product.id]);
  }

  logout(): void {
    localStorage.removeItem('user');
    this.router.navigate(['/']).then(() => window.location.reload());
  }

  private readUserName(): string {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      return user?.fullName || 'Buyer';
    } catch {
      return 'Buyer';
    }
  }
}
