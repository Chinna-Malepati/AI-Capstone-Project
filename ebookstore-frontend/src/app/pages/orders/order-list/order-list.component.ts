import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { OrderService } from '../../../services/order.service';
import { OrderResponse } from '../../../models/models';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatChipsModule, MatIconModule, MatProgressSpinnerModule, MatPaginatorModule, MatSnackBarModule],
  template: `
    <h1 class="page-heading">📦 My Orders</h1>
    @if (loading) { <div class="spinner-overlay"><mat-spinner></mat-spinner></div> }
    @else if (orders.length === 0) {
      <div style="text-align:center;padding:60px">
        <h2>No orders yet</h2>
        <a mat-raised-button color="primary" routerLink="/products">Start Shopping</a>
      </div>
    } @else {
      <div class="orders-list">
        @for (o of orders; track o.orderId) {
          <mat-card class="order-card">
            <div class="order-header">
              <div>
                <div class="order-id">Order #{{ o.orderId }}</div>
                <div class="order-date">{{ o.orderDate | date:'mediumDate' }}</div>
              </div>
              <span class="status-chip" [class]="'status-' + o.orderStatus.toLowerCase()">{{ o.orderStatus }}</span>
              <div class="order-total">₹{{ o.finalAmount }}</div>
            </div>
            <div class="order-items-preview">
              @for (item of o.items?.slice(0, 3); track item.orderItemId) {
                <span class="item-preview">{{ item.productTitle }}</span>
              }
              @if (o.items?.length > 3) { <span class="more">+{{ o.items.length - 3 }} more</span> }
            </div>
            <div class="order-actions">
              <a mat-button color="primary" [routerLink]="['/orders', o.orderId]">View Details</a>
              @if (o.orderStatus === 'PENDING' || o.orderStatus === 'CONFIRMED') {
                <button mat-button color="warn" (click)="cancel(o.orderId)">Cancel Order</button>
              }
              <button mat-button (click)="buyAgain(o.orderId)">🔁 Buy Again</button>
            </div>
          </mat-card>
        }
      </div>
      <mat-paginator [length]="total" [pageSize]="size" [pageSizeOptions]="[5,10,20]" (page)="onPage($event)" showFirstLastButtons></mat-paginator>
    }
  `,
  styles: [`
    .page-heading { font-size: 26px; font-weight: 700; color: #1a237e; margin-bottom: 20px; }
    .orders-list { display: flex; flex-direction: column; gap: 14px; }
    .order-card { padding: 16px; }
    .order-header { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; margin-bottom: 10px; }
    .order-id { font-weight: 700; font-size: 15px; }
    .order-date { color: #888; font-size: 13px; }
    .order-total { font-size: 18px; font-weight: 700; color: #3949ab; margin-left: auto; }
    .status-chip { padding: 3px 12px; border-radius: 12px; font-size: 12px; font-weight: 700; text-transform: uppercase; }
    .status-pending { background: #fff8e1; color: #f9a825; }
    .status-confirmed { background: #e3f2fd; color: #1565c0; }
    .status-shipped { background: #e8f5e9; color: #2e7d32; }
    .status-delivered { background: #e8f5e9; color: #1b5e20; }
    .status-cancelled { background: #ffebee; color: #c62828; }
    .order-items-preview { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
    .item-preview { background: #f7f8fa; padding: 2px 10px; border-radius: 10px; font-size: 12px; }
    .more { color: #888; font-size: 12px; }
    .order-actions { display: flex; gap: 8px; flex-wrap: wrap; }
  `]
})
export class OrderListComponent implements OnInit {
  orders: OrderResponse[] = [];
  loading = true; total = 0; size = 10; page = 0;
  constructor(private orderService: OrderService, private snack: MatSnackBar, private cdr: ChangeDetectorRef) {}
  ngOnInit() { this.load(); }
  load() {
    this.loading = true;
    this.orderService.getOrders(this.page, this.size).subscribe({
      next: p => { this.orders = p.content; this.total = p.totalElements; this.loading = false; this.cdr.detectChanges(); },
      error: () => { this.loading = false; this.cdr.detectChanges(); }
    });
  }
  cancel(id: number) {
    this.orderService.cancel(id).subscribe({ next: () => { this.snack.open('Order cancelled', '', { duration: 2000 }); this.load(); }, error: (e) => this.snack.open(e.error?.message ?? 'Cannot cancel', '', { duration: 3000 }) });
  }
  buyAgain(id: number) {
    this.orderService.buyAgain(id).subscribe({ next: () => this.snack.open('Items added to cart!', '', { duration: 2000 }), error: () => this.snack.open('Failed', '', { duration: 2000 }) });
  }
  onPage(e: PageEvent) { this.page = e.pageIndex; this.size = e.pageSize; this.load(); }
}
