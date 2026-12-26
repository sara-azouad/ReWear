
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductsService } from '../../services/products.service';
import { BuyerCartService } from '../../services/buyer-cart.service';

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
  imports: [CommonModule, FormsModule],
  templateUrl: './buyer-dashboard.html',
  styleUrl: './buyer-dashboard.css'
})
export class BuyerDashboard implements OnInit {

  products: Product[] = [];
  filteredProducts: Product[] = [];

  loading = true;
  errorMessage = '';

  searchTerm = '';
  selectedCategory = 'All';

  cartCount = 0;
  successMessage = '';

  categories: string[] = [
    'All',
    'Clothing',
    'Shoes',
    'Bags',
    'Accessories'
  ];

  constructor(
    private router: Router,
    private productsService: ProductsService,
    private cartService: BuyerCartService
  ) { }

  ngOnInit(): void {
    this.loadProducts();
    this.updateCartCount();
  }

  loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';

    this.productsService.getAvailableProducts().subscribe({
      next: (data: Product[]) => {
        this.products = data;
        this.filteredProducts = data;
        this.loading = false;
        this.filterProducts();
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.errorMessage = 'Unable to load products. Please try again.';
        this.loading = false;
      }
    });
  }

  filterProducts(): void {
    const search = this.searchTerm.toLowerCase().trim();

    this.filteredProducts = this.products.filter(product => {
      const matchesSearch =
        product.title.toLowerCase().includes(search) ||
        product.category.toLowerCase().includes(search);

      const matchesCategory =
        this.selectedCategory === 'All' ||
        product.category === this.selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }

  selectCategory(category: string): void {
    this.selectedCategory = category;
    this.filterProducts();
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product);
    this.updateCartCount();

    this.successMessage = `${product.title} added to cart!`;

    setTimeout(() => {
      this.successMessage = '';
    }, 3000);
  }

  updateCartCount(): void {
    this.cartCount = this.cartService.getCartCount();
  }

  goToCart(): void {
    this.router.navigate(['/buyer-cart']);
  }

  viewProduct(product: Product): void {
    this.router.navigate(['/buyer/product', product.id]);
  }

  logout(): void {
    localStorage.removeItem('user');
    this.router.navigate(['/']).then(() => {
      window.location.reload();
    });
  }
}
