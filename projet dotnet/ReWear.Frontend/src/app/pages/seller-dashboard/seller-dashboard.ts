import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';ytretyui
import { ProductsService } from '../../services/products.service';

@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './seller-dashboard.html',
  styleUrls: ['./seller-dashboard.css']
})
export class SellerDashboard implements OnInit {

  products: any[] = [];
  categories: any[] = [];

  sellerId = 0;

  showProductForm = false;
  isEditing = false;
  editingProductId: number | null = null;

  loading = false;
  saving = false;

  errorMessage = '';
  successMessage = '';

  productForm: any = this.createEmptyForm();

  constructor(
    private router: Router,
    private productsService: ProductsService
  ) { }

  ngOnInit(): void {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      this.sellerId = Number(user.userId);
    } catch {
      this.sellerId = 0;
    }

    if (!this.sellerId) {
      this.errorMessage =
        'Unable to identify your seller account. Please log in again.';
      return;
    }

    this.loadProducts();
    this.loadCategories();
  }

  createEmptyForm(): any {
    return {
      title: '',
      description: '',
      price: null,
      size: '',
      condition: '',
      imageUrl: '',
      categoryId: null,
      sellerId: this.sellerId
    };
  }

  loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';

    this.productsService.getSellerProducts(this.sellerId).subscribe({
      next: (data: any) => {
        this.products = data || [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.errorMessage = 'Unable to load your products. Please try again.';
        this.loading = false;
      }
    });
  }

  loadCategories(): void {
    this.productsService.getCategories().subscribe({
      next: (data: any) => {
        this.categories = data || [];
      },
      error: (error) => {
        console.error('Error loading categories:', error);
        this.errorMessage = 'Unable to load categories.';
      }
    });
  }

  openAddForm(): void {
    this.isEditing = false;
    this.editingProductId = null;
    this.productForm = this.createEmptyForm();
    this.showProductForm = true;
    this.clearMessages();
  }

  openEditForm(product: any): void {
    this.isEditing = true;
    this.editingProductId = product.id;

    this.productForm = {
      title: product.title,
      description: product.description,
      price: product.price,
      size: product.size,
      condition: product.condition,
      imageUrl: product.imageUrl,
      categoryId: product.categoryId,
      sellerId: this.sellerId
    };

    this.showProductForm = true;
    this.clearMessages();
  }

  closeProductForm(): void {
    this.showProductForm = false;
    this.productForm = this.createEmptyForm();
  }

  saveProduct(): void {
    if (
      !this.productForm.title?.trim() ||
      !this.productForm.description?.trim() ||
      this.productForm.price === null ||
      this.productForm.price === '' ||
      Number(this.productForm.price) <= 0 ||
      !this.productForm.size?.trim() ||
      !this.productForm.condition ||
      !this.productForm.categoryId
    ) {
      this.errorMessage =
        'Please complete all required fields with valid values.';
      return;
    }

    this.saving = true;
    this.clearMessages();

    const product = {
      ...this.productForm,
      price: Number(this.productForm.price),
      categoryId: Number(this.productForm.categoryId),
      sellerId: this.sellerId
    };

    if (this.isEditing && this.editingProductId !== null) {
      const updatedProduct = {
        ...product,
        id: this.editingProductId
      };

      this.productsService.updateProduct(updatedProduct).subscribe({
        next: () => {
          this.saving = false;
          this.successMessage = 'Product updated successfully.';
          this.closeProductForm();
          this.loadProducts();
        },
        error: (error) => {
          console.error('Error updating product:', error);
          this.saving = false;
          this.errorMessage = 'Unable to update the product.';
        }
      });

    } else {
      this.productsService.addProduct(product).subscribe({
        next: () => {
          this.saving = false;
          this.successMessage = 'Product added successfully.';
          this.closeProductForm();
          this.loadProducts();
        },
        error: (error) => {
          console.error('Error adding product:', error);
          this.saving = false;
          this.errorMessage = 'Unable to add the product.';
        }
      });
    }
  }

  deleteProduct(product: any): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.title}"?`
    );

    if (!confirmed) return;

    this.clearMessages();

    this.productsService
      .deleteProduct(product.id, this.sellerId)
      .subscribe({
        next: () => {
          this.successMessage = 'Product deleted successfully.';
          this.loadProducts();
        },
        error: (error) => {
          console.error('Error deleting product:', error);
          this.errorMessage = 'Unable to delete the product.';
        }
      });
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

  logout(): void {
    localStorage.removeItem('user');

    this.router.navigate(['/']).then(() => {
      window.location.reload();
    });
  }
}
