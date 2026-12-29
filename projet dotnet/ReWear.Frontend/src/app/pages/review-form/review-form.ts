import { Component, Input, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { ReviewsService } from '../../services/reviews.service';

// Shown under a delivered order
@Component({
  selector: 'app-review-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './review-form.html',
  styleUrl: '../buyer-checkout/buyer-checkout.css',
  styles: ':host { display: block; margin-top: 14px; }'
})
export class ReviewForm {

  @Input() userId: number | null = null;
  @Input() sellerId = 0;
  @Input() sellerName = '';

  showForm = false;
  saving = false;
  form = { rating: 5, comment: '' };
  message = '';
  errorMessage = '';

  constructor(
    private reviewsService: ReviewsService,
    private cdr: ChangeDetectorRef
  ) { }

  save(): void {
    if (!this.userId || this.saving) return;

    this.saving = true;
    this.errorMessage = '';

    this.reviewsService.addReview(this.userId, { sellerId: this.sellerId, ...this.form })
      .pipe(finalize(() => {
        this.saving = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (response: any) => {
          this.message = response.message;
        },
        error: (error: any) => {
          this.errorMessage = error.error?.message || 'Unable to send your review.';
        }
      });
  }
}
