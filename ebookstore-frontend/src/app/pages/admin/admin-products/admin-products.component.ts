import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule } from '@angular/material/dialog';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ProductService } from '../../../services/product.service';
import { CategoryService, BrandService } from '../../../services/category-brand.service';
import { ProductResponse, CategoryResponse, BrandResponse, Page } from '../../../models/models';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatIconModule, MatSnackBarModule, MatProgressSpinnerModule, MatTableModule, MatDialogModule, MatPaginatorModule],
  template: `
    <h1 class="page-heading">⚙️ Admin — Product Management</h1>
    <div class="admin-layout">
      <!-- Table -->
      <mat-card class="table-card">
        <mat-card-header><mat-card-title>All Products ({{ total }})</mat-card-title></mat-card-header>
        <mat-card-content>
          @if (loading) { <div class="spinner-overlay"><mat-spinner></mat-spinner></div> }
          @else {
            <table mat-table [dataSource]="products" class="full-table">
              <ng-container matColumnDef="title">
                <th mat-header-cell *matHeaderCellDef>Title</th>
                <td mat-cell *matCellDef="let p">{{ p.title }}</td>
              </ng-container>
              <ng-container matColumnDef="author">
                <th mat-header-cell *matHeaderCellDef>Author</th>
                <td mat-cell *matCellDef="let p">{{ p.author }}</td>
              </ng-container>
              <ng-container matColumnDef="price">
                <th mat-header-cell *matHeaderCellDef>Price</th>
                <td mat-cell *matCellDef="let p">₹{{ p.discountPrice ?? p.price }}</td>
              </ng-container>
              <ng-container matColumnDef="stock">
                <th mat-header-cell *matHeaderCellDef>Stock</th>
                <td mat-cell *matCellDef="let p" [class.low-stock]="p.stockQuantity < 10">{{ p.stockQuantity }}</td>
              </ng-container>
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let p">
                  <button mat-icon-button color="primary" (click)="editProduct(p)"><mat-icon>edit</mat-icon></button>
                  <button mat-icon-button color="warn" (click)="deleteProduct(p.productId)"><mat-icon>delete</mat-icon></button>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="columns"></tr>
              <tr mat-row *matRowDef="let row; columns: columns;"></tr>
            </table>
            <mat-paginator [length]="total" [pageSize]="size" [pageSizeOptions]="[10,20,50]" (page)="onPage($event)" showFirstLastButtons></mat-paginator>
          }
        </mat-card-content>
      </mat-card>

      <!-- Form -->
      <mat-card class="form-card">
        <mat-card-header><mat-card-title>{{ editingId ? 'Edit Product' : 'Add New Product' }}</mat-card-title></mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full"><mat-label>Title</mat-label><input matInput formControlName="title"></mat-form-field>
            <mat-form-field appearance="outline" class="full"><mat-label>Author</mat-label><input matInput formControlName="author"></mat-form-field>
            <mat-form-field appearance="outline" class="full"><mat-label>ISBN</mat-label><input matInput formControlName="isbn"></mat-form-field>
            <mat-form-field appearance="outline" class="full"><mat-label>Description</mat-label><textarea matInput formControlName="description" rows="3"></textarea></mat-form-field>
            <div class="row">
              <mat-form-field appearance="outline" class="half"><mat-label>Price ₹</mat-label><input matInput type="number" formControlName="price"></mat-form-field>
              <mat-form-field appearance="outline" class="half"><mat-label>Discount Price ₹</mat-label><input matInput type="number" formControlName="discountPrice"></mat-form-field>
            </div>
            <mat-form-field appearance="outline" class="full">
              <mat-label>Category</mat-label>
              <mat-select formControlName="categoryId">
                @for (c of categories; track c.categoryId) { <mat-option [value]="c.categoryId">{{ c.categoryName }}</mat-option> }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline" class="full">
              <mat-label>Brand/Publisher</mat-label>
              <mat-select formControlName="brandId">
                @for (b of brands; track b.brandId) { <mat-option [value]="b.brandId">{{ b.brandName }}</mat-option> }
              </mat-select>
            </mat-form-field>
            <div class="row">
              <mat-form-field appearance="outline" class="half"><mat-label>Stock Qty</mat-label><input matInput type="number" formControlName="stockQuantity"></mat-form-field>
              <mat-form-field appearance="outline" class="half"><mat-label>Delivery Days</mat-label><input matInput type="number" formControlName="tentativeDeliveryDays"></mat-form-field>
            </div>
            <mat-form-field appearance="outline" class="full"><mat-label>Image URL</mat-label><input matInput formControlName="imageUrl"></mat-form-field>
            <div class="form-actions">
              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">{{ editingId ? 'Update' : 'Add Product' }}</button>
              @if (editingId) { <button mat-button type="button" (click)="cancelEdit()">Cancel</button> }
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-heading { font-size: 26px; font-weight: 700; color: #1a237e; margin-bottom: 20px; }
    .admin-layout { display: grid; grid-template-columns: 1fr 400px; gap: 24px; align-items: start; }
    @media (max-width: 1000px) { .admin-layout { grid-template-columns: 1fr; } }
    .table-card { overflow: auto; }
    .full-table { width: 100%; }
    .low-stock { color: #f44336; font-weight: 700; }
    .full { width: 100%; margin-bottom: 8px; }
    .row { display: flex; gap: 10px; } .half { flex: 1; margin-bottom: 8px; }
    .form-actions { display: flex; gap: 10px; margin-top: 12px; }
  `]
})
export class AdminProductsComponent implements OnInit {
  products: ProductResponse[] = [];
  categories: CategoryResponse[] = [];
  brands: BrandResponse[] = [];
  loading = false;
  total = 0; size = 10; page = 0;
  editingId: number | null = null;
  columns = ['title', 'author', 'price', 'stock', 'actions'];

  form: any;

  constructor(private productService: ProductService, private categoryService: CategoryService, private brandService: BrandService, private snack: MatSnackBar, private fb: FormBuilder, private cdr: ChangeDetectorRef) {
    this.form = this.fb.group({
      title: ['', Validators.required], author: ['', Validators.required], isbn: [''],
      description: [''], price: [null, [Validators.required, Validators.min(0)]],
      discountPrice: [null], categoryId: [null, Validators.required],
      brandId: [null, Validators.required], stockQuantity: [0, [Validators.required, Validators.min(0)]],
      tentativeDeliveryDays: [7], imageUrl: ['']
    });
  }

  ngOnInit() {
    this.categoryService.getAll().subscribe(c => this.categories = c);
    this.brandService.getAll().subscribe(b => this.brands = b);
    this.load();
  }

  load() {
    this.loading = true;
    this.productService.getAll(this.page, this.size).subscribe({
      next: (p: Page<ProductResponse>) => { this.products = p.content; this.total = p.totalElements; this.loading = false; this.cdr.detectChanges(); },
      error: (e: any) => { this.loading = false; this.cdr.detectChanges(); this.snack.open(e.error?.message ?? 'Failed to load products', '', { duration: 3000 }); }
    });
  }

  onSubmit() {
    if (this.form.invalid) return;
    const val: any = this.form.value;
    const obs = this.editingId ? this.productService.update(this.editingId, val) : this.productService.create(val);
    obs.subscribe({
      next: () => { this.snack.open(this.editingId ? 'Updated!' : 'Created!', '', { duration: 2000 }); this.cancelEdit(); this.load(); },
      error: (e: any) => this.snack.open(e.error?.message ?? 'Error', '', { duration: 3000 })
    });
  }

  editProduct(p: ProductResponse) { this.editingId = p.productId; this.form.patchValue({ title: p.title, author: p.author, isbn: p.isbn, description: p.description, price: p.price as any, discountPrice: p.discountPrice as any, categoryId: p.categoryId as any, brandId: p.brandId as any, stockQuantity: p.stockQuantity, tentativeDeliveryDays: p.tentativeDeliveryDays, imageUrl: p.imageUrl }); }
  cancelEdit() {
    this.editingId = null;
    this.form.reset({ tentativeDeliveryDays: 7, stockQuantity: 0 });
    this.form.markAsPristine();
    this.form.markAsUntouched();
  }
  deleteProduct(id: number) { if (!confirm('Delete this product?')) return; this.productService.delete(id).subscribe(() => { this.snack.open('Deleted', '', { duration: 2000 }); this.load(); }); }
  onPage(e: PageEvent) { this.page = e.pageIndex; this.size = e.pageSize; this.load(); }
}
