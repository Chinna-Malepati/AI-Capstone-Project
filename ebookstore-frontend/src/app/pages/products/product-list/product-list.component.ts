import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { ProductService } from '../../../services/product.service';
import { CategoryService, BrandService } from '../../../services/category-brand.service';
import { ProductResponse, CategoryResponse, BrandResponse, Page } from '../../../models/models';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, MatCardModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatPaginatorModule, MatProgressSpinnerModule, MatIconModule],
  template: `
    <h1 class="page-heading">📚 All Books</h1>
    <!-- Filters -->
    <div class="filters-bar">
      <mat-form-field appearance="outline" class="filter-field">
        <mat-label>Search</mat-label>
        <input matInput [(ngModel)]="searchQuery" (keyup.enter)="applyFilters()" placeholder="Title, author...">
        <mat-icon matSuffix (click)="applyFilters()" style="cursor:pointer">search</mat-icon>
      </mat-form-field>
      <mat-form-field appearance="outline" class="filter-field">
        <mat-label>Category</mat-label>
        <mat-select [(ngModel)]="selectedCategoryId" (selectionChange)="applyFilters()">
          <mat-option [value]="null">All</mat-option>
          @for (c of categories; track c.categoryId) {
            <mat-option [value]="c.categoryId">{{ c.categoryName }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline" class="filter-field">
        <mat-label>Brand</mat-label>
        <mat-select [(ngModel)]="selectedBrandId" (selectionChange)="applyFilters()">
          <mat-option [value]="null">All</mat-option>
          @for (b of brands; track b.brandId) {
            <mat-option [value]="b.brandId">{{ b.brandName }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline" class="filter-field sm">
        <mat-label>Min ₹</mat-label>
        <input matInput type="number" [(ngModel)]="minPrice" (change)="applyFilters()">
      </mat-form-field>
      <mat-form-field appearance="outline" class="filter-field sm">
        <mat-label>Max ₹</mat-label>
        <input matInput type="number" [(ngModel)]="maxPrice" (change)="applyFilters()">
      </mat-form-field>
      <button mat-stroked-button (click)="clearFilters()">Clear</button>
    </div>

    @if (loading) {
      <div class="spinner-overlay"><mat-spinner></mat-spinner></div>
    } @else {
      <p class="result-count">{{ totalElements }} books found</p>
      <div class="product-grid">
        @for (p of products; track p.productId) {
          <mat-card class="product-card" [routerLink]="['/products', p.productId]">
            <div class="book-cover">📖</div>
            <mat-card-content>
              <div class="product-title">{{ p.title }}</div>
              <div class="product-author">by {{ p.author }}</div>
              <div class="cat-badge">{{ p.categoryName }}</div>
              <div class="product-price">
                @if (p.discountPrice) { <span class="discount">₹{{ p.discountPrice }}</span> <span class="original">₹{{ p.price }}</span> }
                @else { <span class="discount">₹{{ p.price }}</span> }
              </div>
              <div class="rating">⭐ {{ p.rating | number:'1.1-1' }} &nbsp; <span class="stock" [class.out]="p.stockQuantity === 0">{{ p.stockQuantity > 0 ? 'In Stock' : 'Out of Stock' }}</span></div>
            </mat-card-content>
          </mat-card>
        }
      </div>
      <mat-paginator [length]="totalElements" [pageSize]="pageSize" [pageSizeOptions]="[12,20,40]" (page)="onPageChange($event)" showFirstLastButtons></mat-paginator>
    }
  `,
  styles: [`
    .page-heading { font-size: 26px; font-weight: 700; color: #1a237e; margin-bottom: 16px; }
    .filters-bar { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; background: #fff; padding: 16px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 1px 4px #0001; }
    .filter-field { min-width: 160px; } .filter-field.sm { min-width: 90px; }
    .result-count { color: #57606a; font-size: 14px; margin-bottom: 12px; }
    .product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 16px; margin-bottom: 24px; }
    .product-card { cursor: pointer; transition: transform .15s; } .product-card:hover { transform: translateY(-3px); }
    .book-cover { height: 110px; background: #e8eaf6; display: flex; align-items: center; justify-content: center; font-size: 44px; }
    .product-title { font-weight: 600; font-size: 13px; margin: 8px 0 2px; line-height: 1.3; }
    .product-author { color: #57606a; font-size: 12px; }
    .cat-badge { display: inline-block; background: #e8eaf6; color: #3949ab; padding: 1px 8px; border-radius: 10px; font-size: 11px; margin: 4px 0; }
    .discount { color: #3949ab; font-weight: 700; } .original { color: #999; text-decoration: line-through; font-size: 12px; margin-left: 4px; }
    .rating { font-size: 12px; color: #57606a; margin-top: 4px; }
    .stock { color: #4caf50; font-weight: 600; } .stock.out { color: #f44336; }
  `]
})
export class ProductListComponent implements OnInit {
  products: ProductResponse[] = [];
  categories: CategoryResponse[] = [];
  brands: BrandResponse[] = [];
  loading = false;
  totalElements = 0;
  pageSize = 20;
  currentPage = 0;
  searchQuery = '';
  selectedCategoryId: number | null = null;
  selectedBrandId: number | null = null;
  minPrice: number | null = null;
  maxPrice: number | null = null;

  constructor(private productService: ProductService, private categoryService: CategoryService, private brandService: BrandService, private route: ActivatedRoute, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.categoryService.getAll().subscribe(c => this.categories = c);
    this.brandService.getAll().subscribe(b => this.brands = b);
    this.route.queryParams.subscribe(p => {
      if (p['categoryId']) this.selectedCategoryId = +p['categoryId'];
      this.loadProducts();
    });
  }

  loadProducts() {
    this.loading = true;
    const filters = {
      categoryId: this.selectedCategoryId ?? undefined,
      brandId: this.selectedBrandId ?? undefined,
      minPrice: this.minPrice ?? undefined,
      maxPrice: this.maxPrice ?? undefined,
      search: this.searchQuery || undefined
    };
    const hasFilter = Object.values(filters).some(v => v !== undefined);
    const obs = hasFilter
      ? this.productService.filter(filters, this.currentPage, this.pageSize)
      : this.productService.getAll(this.currentPage, this.pageSize);

    obs.subscribe({
      next: (page) => {
        this.products = page.content;
        this.totalElements = page.totalElements;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load products', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  applyFilters() { this.currentPage = 0; this.loadProducts(); }
  clearFilters() { this.searchQuery = ''; this.selectedCategoryId = null; this.selectedBrandId = null; this.minPrice = null; this.maxPrice = null; this.applyFilters(); }
  onPageChange(e: PageEvent) { this.currentPage = e.pageIndex; this.pageSize = e.pageSize; this.loadProducts(); }
}
