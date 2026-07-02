import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { ProductService } from '../../../services/product.service';
import { CartService } from '../../../services/cart.service';
import { ReviewService } from '../../../services/review.service';
import { AuthService } from '../../../services/auth.service';
import { ProductResponse, ReviewResponse } from '../../../models/models';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatProgressSpinnerModule, MatSnackBarModule, MatDividerModule],
  template: `
    @if (loading) { <div class="spinner-overlay"><mat-spinner></mat-spinner></div> }
    @else if (product) {
      <div class="detail-layout">
        <div class="book-cover-lg">📖</div>
        <div class="book-info">
          <div class="category-badge">{{ product.categoryName }} · {{ product.brandName }}</div>
          <h1>{{ product.title }}</h1>
          <p class="author">by <strong>{{ product.author }}</strong></p>
          @if (product.isbn) { <p class="isbn">ISBN: {{ product.isbn }}</p> }
          <div class="rating-row">
            @for (s of stars(product.rating); track $index) { <mat-icon class="star">{{ s }}</mat-icon> }
            <span class="rating-num">{{ product.rating | number:'1.1-1' }}</span>
          </div>
          <div class="price-row">
            @if (product.discountPrice) {
              <span class="price-main">₹{{ product.discountPrice }}</span>
              <span class="price-orig">₹{{ product.price }}</span>
              <span class="discount-badge">{{ discountPct(product) }}% off</span>
            } @else {
              <span class="price-main">₹{{ product.price }}</span>
            }
          </div>
          <p class="delivery">🚚 Estimated delivery: <strong>{{ product.tentativeDeliveryDays }} days</strong></p>
          <p class="stock-status" [class.out]="product.stockQuantity === 0">
            {{ product.stockQuantity > 0 ? '✅ In Stock (' + product.stockQuantity + ' available)' : '❌ Out of Stock' }}
          </p>
          <div class="qty-row">
            <label>Qty:</label>
            <input type="number" [(ngModel)]="quantity" min="1" [max]="product.stockQuantity" class="qty-input">
          </div>
          <div class="action-row">
            <button mat-raised-button color="primary" [disabled]="product.stockQuantity === 0" (click)="addToCart()">
              <mat-icon>add_shopping_cart</mat-icon> Add to Cart
            </button>
            <a mat-stroked-button routerLink="/cart">Go to Cart</a>
          </div>
          @if (product.description) {
            <mat-divider style="margin:20px 0"></mat-divider>
            <h3>Description</h3>
            <p class="description">{{ product.description }}</p>
          }
        </div>
      </div>

      <!-- Reviews -->
      <mat-divider style="margin:32px 0"></mat-divider>
      <h2>Customer Reviews</h2>
      @if (isLoggedIn) {
        <div class="review-form">
          <h3>Write a Review</h3>
          <div class="star-select">
            @for (n of [1,2,3,4,5]; track n) {
              <mat-icon class="star-btn" [class.filled]="n <= newRating" (click)="newRating = n">{{ n <= newRating ? 'star' : 'star_border' }}</mat-icon>
            }
          </div>
          <mat-form-field appearance="outline" style="width:100%">
            <mat-label>Your Review</mat-label>
            <textarea matInput [(ngModel)]="newReviewText" rows="3"></textarea>
          </mat-form-field>
          <button mat-raised-button color="primary" [disabled]="newRating === 0" (click)="submitReview()">Submit Review</button>
        </div>
      }
      <div class="reviews-list">
        @for (r of reviews; track r.reviewId) {
          <div class="review-item">
            <div class="review-header">
              <strong>{{ r.username }}</strong>
              <span class="review-stars">{{ '⭐'.repeat(r.rating) }}</span>
              @if (r.isVerifiedPurchase) { <span class="verified">✅ Verified Purchase</span> }
              <span class="review-date">{{ r.reviewDate | date:'mediumDate' }}</span>
            </div>
            <p class="review-text">{{ r.reviewText }}</p>
          </div>
        }
        @if (reviews.length === 0) { <p class="no-reviews">No reviews yet. Be the first!</p> }
      </div>

      <!-- Related -->
      @if (relatedProducts.length) {
        <mat-divider style="margin:32px 0"></mat-divider>
        <h2>Related Books</h2>
        <div class="related-grid">
          @for (p of relatedProducts; track p.productId) {
            <mat-card [routerLink]="['/products', p.productId]" class="related-card">
              <mat-card-content>
                <div class="related-title">{{ p.title }}</div>
                <div class="related-author">{{ p.author }}</div>
                <div>₹{{ p.discountPrice ?? p.price }}</div>
              </mat-card-content>
            </mat-card>
          }
        </div>
      }
    }
  `,
  styles: [`
    .detail-layout { display: flex; gap: 40px; flex-wrap: wrap; }
    .book-cover-lg { width: 220px; height: 280px; background: #e8eaf6; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 80px; flex-shrink: 0; }
    .book-info { flex: 1; min-width: 280px; }
    .category-badge { color: #3949ab; font-size: 13px; font-weight: 500; margin-bottom: 8px; }
    h1 { font-size: 28px; margin: 0 0 8px; }
    .author { color: #444; margin: 0 0 4px; }
    .isbn { color: #888; font-size: 13px; }
    .rating-row { display: flex; align-items: center; gap: 4px; margin: 8px 0; }
    .star { color: #f9a825; font-size: 20px; }
    .rating-num { font-size: 15px; color: #555; margin-left: 4px; }
    .price-row { margin: 12px 0; display: flex; align-items: center; gap: 10px; }
    .price-main { font-size: 28px; font-weight: 700; color: #3949ab; }
    .price-orig { font-size: 16px; color: #999; text-decoration: line-through; }
    .discount-badge { background: #e8f5e9; color: #388e3c; padding: 2px 8px; border-radius: 10px; font-size: 13px; }
    .delivery { color: #444; }
    .stock-status { font-weight: 600; color: #4caf50; } .stock-status.out { color: #f44336; }
    .qty-row { display: flex; align-items: center; gap: 10px; margin: 12px 0; }
    .qty-input { width: 64px; padding: 6px; border: 1px solid #ccc; border-radius: 4px; font-size: 15px; text-align: center; }
    .action-row { display: flex; gap: 12px; margin: 12px 0; flex-wrap: wrap; }
    .description { color: #444; line-height: 1.7; }
    .review-form { background: #f7f8fa; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
    .star-select { display: flex; margin-bottom: 12px; }
    .star-btn { cursor: pointer; color: #ccc; font-size: 28px; } .star-btn.filled { color: #f9a825; }
    .review-item { border-bottom: 1px solid #eee; padding: 14px 0; }
    .review-header { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 4px; }
    .review-stars { color: #f9a825; }
    .verified { font-size: 12px; color: #388e3c; }
    .review-date { font-size: 12px; color: #888; margin-left: auto; }
    .review-text { color: #444; margin: 0; }
    .no-reviews { color: #888; }
    .related-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 14px; }
    .related-card { cursor: pointer; } .related-title { font-weight: 600; font-size: 13px; } .related-author { color: #888; font-size: 12px; }
  `]
})
export class ProductDetailComponent implements OnInit {
  product: ProductResponse | null = null;
  reviews: ReviewResponse[] = [];
  relatedProducts: ProductResponse[] = [];
  loading = true;
  quantity = 1;
  newRating = 0;
  newReviewText = '';
  isLoggedIn = false;

  constructor(
    private route: ActivatedRoute, private router: Router,
    private productService: ProductService, private cartService: CartService,
    private reviewService: ReviewService, private auth: AuthService,
    private snack: MatSnackBar, private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.isLoggedIn = !!this.auth.getToken();
    this.route.params.subscribe(p => {
      const id = +p['id'];
      this.loading = true;
      this.product = null;
      this.reviews = [];
      this.relatedProducts = [];
      this.productService.getById(id).subscribe({
        next: prod => { this.product = prod; this.loading = false; this.cdr.detectChanges(); },
        error: (err) => { console.error(err); this.loading = false; this.cdr.detectChanges(); }
      });
      this.reviewService.getByProduct(id).subscribe({
        next: page => { this.reviews = page.content; this.cdr.detectChanges(); },
        error: () => { this.reviews = []; }
      });
      this.productService.getRelated(id).subscribe({
        next: r => { this.relatedProducts = r; this.cdr.detectChanges(); },
        error: () => {}
      });
    });
  }

  addToCart() {
    if (!this.isLoggedIn) { this.router.navigate(['/login']); return; }
    this.cartService.addToCart({ productId: this.product!.productId, quantity: this.quantity }).subscribe({
      next: () => this.snack.open('Added to cart!', 'View Cart', { duration: 3000 }).onAction().subscribe(() => this.router.navigate(['/cart'])),
      error: () => this.snack.open('Failed to add to cart', '', { duration: 3000 })
    });
  }

  submitReview() {
    this.reviewService.add({ productId: this.product!.productId, rating: this.newRating, reviewText: this.newReviewText }).subscribe({
      next: r => { this.reviews.unshift(r); this.newRating = 0; this.newReviewText = ''; this.snack.open('Review submitted!', '', { duration: 2000 }); },
      error: (e) => this.snack.open(e.error?.message ?? 'Failed', '', { duration: 3000 })
    });
  }

  stars(rating: number) { return [1,2,3,4,5].map(n => n <= Math.round(rating) ? 'star' : 'star_border'); }
  discountPct(p: ProductResponse) { return Math.round((1 - p.discountPrice! / p.price) * 100); }
}
