import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category-brand.service';
import { ProductResponse, CategoryResponse } from '../../models/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule],
  template: `
    <!-- Hero -->
    <section class="hero">
      <h1>Discover Your Next Great Read</h1>
      <p>Thousands of books across every genre — delivered to your door.</p>
      <a mat-raised-button color="accent" routerLink="/products">Browse All Books</a>
    </section>

    <!-- Categories -->
    <section class="section">
      <h2 class="section-title">Browse by Category</h2>
      <div class="chip-row">
        @for (cat of categories; track cat.categoryId) {
          <a [routerLink]="['/products']" [queryParams]="{ categoryId: cat.categoryId }" class="cat-chip">
            {{ cat.categoryName }}
          </a>
        }
      </div>
    </section>

    <!-- Top Rated -->
    <section class="section">
      <h2 class="section-title">⭐ Top Rated Books</h2>
      <div class="product-grid">
        @for (p of topRated; track p.productId) {
          <mat-card class="product-card">
            <div class="book-cover">📖</div>
            <mat-card-content>
              <div class="product-title">{{ p.title }}</div>
              <div class="product-author">{{ p.author }}</div>
              <div class="product-rating">⭐ {{ p.rating | number:'1.1-1' }}</div>
              <div class="product-price">
                @if (p.discountPrice) { <span class="discount">₹{{ p.discountPrice }}</span> <span class="original">₹{{ p.price }}</span> }
                @else { <span class="discount">₹{{ p.price }}</span> }
              </div>
            </mat-card-content>
            <mat-card-actions>
              <a mat-button color="primary" [routerLink]="['/products', p.productId]">View Details</a>
            </mat-card-actions>
          </mat-card>
        }
      </div>
    </section>

    <!-- New Arrivals -->
    <section class="section">
      <h2 class="section-title">🆕 New Arrivals</h2>
      <div class="product-grid">
        @for (p of newArrivals; track p.productId) {
          <mat-card class="product-card">
            <div class="book-cover">📗</div>
            <mat-card-content>
              <div class="product-title">{{ p.title }}</div>
              <div class="product-author">{{ p.author }}</div>
              <div class="product-price">
                @if (p.discountPrice) { <span class="discount">₹{{ p.discountPrice }}</span> }
                @else { <span class="discount">₹{{ p.price }}</span> }
              </div>
            </mat-card-content>
            <mat-card-actions>
              <a mat-button color="primary" [routerLink]="['/products', p.productId]">View Details</a>
            </mat-card-actions>
          </mat-card>
        }
      </div>
    </section>
  `,
  styles: [`
    .hero { background: linear-gradient(135deg, #3949ab, #1a237e); color: #fff; padding: 64px 32px; border-radius: 12px; text-align: center; margin-bottom: 40px; }
    .hero h1 { font-size: 36px; margin-bottom: 12px; }
    .hero p { font-size: 18px; margin-bottom: 24px; opacity: .85; }
    .section { margin-bottom: 40px; }
    .section-title { font-size: 22px; font-weight: 700; margin-bottom: 16px; color: #1a237e; }
    .chip-row { display: flex; flex-wrap: wrap; gap: 10px; }
    .cat-chip { padding: 6px 16px; background: #e8eaf6; color: #3949ab; border-radius: 20px; font-size: 14px; font-weight: 500; cursor: pointer; transition: background .2s; text-decoration: none; }
    .cat-chip:hover { background: #c5cae9; }
    .product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px; }
    .product-card { cursor: pointer; }
    .book-cover { height: 120px; background: #e8eaf6; display: flex; align-items: center; justify-content: center; font-size: 48px; border-radius: 8px 8px 0 0; }
    .product-title { font-weight: 600; font-size: 14px; margin: 8px 0 4px; line-height: 1.3; }
    .product-author { color: #57606a; font-size: 12px; }
    .product-rating { color: #f9a825; font-size: 13px; margin: 4px 0; }
    .product-price { margin-top: 6px; }
    .discount { color: #3949ab; font-weight: 700; font-size: 15px; }
    .original { color: #999; text-decoration: line-through; font-size: 12px; margin-left: 6px; }
  `]
})
export class HomeComponent implements OnInit {
  topRated: ProductResponse[] = [];
  newArrivals: ProductResponse[] = [];
  categories: CategoryResponse[] = [];

  constructor(private productService: ProductService, private categoryService: CategoryService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.productService.getTopRated().subscribe(p => { this.topRated = p; this.cdr.detectChanges(); });
    this.productService.getNewArrivals().subscribe(p => { this.newArrivals = p; this.cdr.detectChanges(); });
    this.categoryService.getAll().subscribe(c => { this.categories = c; this.cdr.detectChanges(); });
  }
}
