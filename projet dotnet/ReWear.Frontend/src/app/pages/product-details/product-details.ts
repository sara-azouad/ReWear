
import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductsService } from '../../services/products.service';
import { ProductActions } from '../product-actions/product-actions';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, ProductActions],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css'
})
export class ProductDetails implements OnInit {

  product: any = null;
  loading = true;
  errorMessage = '';
  private cdr = inject(ChangeDetectorRef);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productsService: ProductsService
  ) { }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id || id <= 0) {
      this.errorMessage = 'Invalid product ID.';
      this.loading = false;
      return;
    }

    this.productsService.getAvailableProducts().subscribe({
      next: (products) => {
        this.product = products.find((p: any) => p.id === id);

        if (!this.product) {
          this.errorMessage = 'Product not found.';
        }

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Unable to load product details.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/buyer-dashboard']);
  }
}
