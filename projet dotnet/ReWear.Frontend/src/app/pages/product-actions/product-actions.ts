import { Component, Input, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { BuyerCartService } from '../../services/buyer-cart.service';
import { BuyerFavoritesService } from '../../services/buyer-favorites.service';
import { ReportsService } from '../../services/reports.service';
import { ReviewsService } from '../../services/reviews.service';

// Buyer actions and seller reviews, shown on the product details page
@Component({
  selector: 'app-product-actions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-actions.html',
  styleUrls: ['../product-details/product-details.css', './product-actions.css']
})
export class ProductActions implements OnInit {

  @Input() product: any;

  readonly reasons = ['Counterfeit item', 'Misleading description', 'Inappropriate content', 'Other'];

  userId = 0;
  reviews: any[] = [];
  message = '';
  errorMessage = '';

  showReportForm = false;
  sendingReport = false;
  reportForm = { reason: 'Counterfeit item', description: '' };

  constructor(
    private cartService: BuyerCartService,
    private favoritesService: BuyerFavoritesService,
    private reportsService: ReportsService,
    private reviewsService: ReviewsService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.userId = Number(JSON.parse(localStorage.getItem('user') || '{}').userId) || 0;

    this.reviewsService.getSellerReviews(this.product.sellerId)
      .pipe(finalize(() => this.cdr.detectChanges()))
      .subscribe({
        next: (data: any) => this.reviews = Array.isArray(data) ? data : [],
        error: (error: unknown) => console.error('Error loading reviews:', error)
      });
  }

  get averageRating(): number {
    return this.reviews.reduce((total, review) => total + review.rating, 0) / this.reviews.length;
  }

  addToCart(): void {
    this.cartService.addToCart(this.product);
    this.errorMessage = '';
    this.message = 'Product added to cart!';
  }

  addFavorite(): void {
    this.showResult(this.favoritesService.addFavorite(this.userId, this.product.id));
  }

  contactSeller(): void {
    this.router.navigate(['/buyer-messages'], {
      queryParams: { sellerId: this.product.sellerId, sellerName: this.product.sellerName }
    });
  }

  sendReport(): void {
    if (this.sendingReport) return;

    this.sendingReport = true;
    this.showResult(this.reportsService.addReport(this.userId, {
      productId: this.product.id,
      ...this.reportForm
    }));
  }

  // Displays the API answer, whatever the action
  private showResult(request: any): void {
    this.message = '';
    this.errorMessage = '';

    request
      .pipe(finalize(() => {
        this.sendingReport = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (response: any) => {
          this.message = response.message;
          this.showReportForm = false;
        },
        error: (error: any) => {
          this.errorMessage = error.error?.message || 'Something went wrong. Please try again.';
        }
      });
  }
}
