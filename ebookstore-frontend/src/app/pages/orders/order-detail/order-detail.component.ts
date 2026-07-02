import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { OrderService } from '../../../services/order.service';
import { OrderResponse } from '../../../models/models';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatDividerModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    @if (loading) { <div class="spinner-overlay"><mat-spinner></mat-spinner></div> }
    @else if (order) {
      <div class="header-row">
        <h1>Order #{{ order.orderId }}</h1>
        <span class="status-chip" [class]="'status-' + order.orderStatus.toLowerCase()">{{ order.orderStatus }}</span>
        @if (order.orderStatus === 'PENDING' || order.orderStatus === 'CONFIRMED') {
          <button mat-stroked-button color="warn" (click)="cancel()">Cancel Order</button>
        }
        <button mat-stroked-button (click)="buyAgain()">🔁 Buy Again</button>
        <a mat-button routerLink="/orders">← Back to Orders</a>
      </div>

      <div class="detail-grid">
        <!-- Items -->
        <mat-card>
          <mat-card-header><mat-card-title>Items</mat-card-title></mat-card-header>
          <mat-card-content>
            @for (item of order.items; track item.orderItemId) {
              <div class="order-item">
                <div class="item-icon">📖</div>
                <div class="item-info">
                  <div class="item-title">{{ item.productTitle }}</div>
                  <div class="item-author">{{ item.productAuthor }}</div>
                </div>
                <div class="item-qty">x{{ item.quantity }}</div>
                <div class="item-price">₹{{ item.subtotal }}</div>
              </div>
              <mat-divider></mat-divider>
            }
            <div class="totals">
              <div class="total-row"><span>Subtotal</span><span>₹{{ order.totalAmount }}</span></div>
              <div class="total-row"><span>Gift Points Used</span><span>-₹{{ order.giftPointsUsed }}</span></div>
              <div class="total-row final"><strong>Final Total</strong><strong>₹{{ order.finalAmount }}</strong></div>
            </div>
          </mat-card-content>
        </mat-card>

        <div class="side-cards">
          <!-- Delivery Address -->
          <mat-card>
            <mat-card-header><mat-card-title>📍 Delivery Address</mat-card-title></mat-card-header>
            <mat-card-content>
              @if (order.address) {
                <p><strong>{{ order.address.fullName }}</strong></p>
                <p>{{ order.address.addressLine1 }}</p>
                @if (order.address.addressLine2) { <p>{{ order.address.addressLine2 }}</p> }
                <p>{{ order.address.city }}, {{ order.address.state }} - {{ order.address.postalCode }}</p>
                <p>{{ order.address.country }}</p>
                <p>📞 {{ order.address.phoneNumber }}</p>
              }
            </mat-card-content>
          </mat-card>

          <!-- Payment -->
          <mat-card>
            <mat-card-header><mat-card-title>💳 Payment</mat-card-title></mat-card-header>
            <mat-card-content>
              @if (order.payment) {
                <p><strong>Method:</strong> {{ order.payment.paymentMethod }}</p>
                <p><strong>Status:</strong> <span [class]="'pay-' + order.payment.paymentStatus.toLowerCase()">{{ order.payment.paymentStatus }}</span></p>
                <p><strong>Amount:</strong> ₹{{ order.payment.amount }}</p>
                <p><strong>Transaction:</strong> {{ order.payment.transactionId }}</p>
                @if (order.payment.cardLastFourDigits) { <p><strong>Card ending:</strong> **** {{ order.payment.cardLastFourDigits }}</p> }
              } @else {
                <p class="warn">Payment pending</p>
              }
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    }
  `,
  styles: [`
    .header-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 24px; }
    h1 { margin: 0; font-size: 24px; color: #1a237e; }
    .status-chip { padding: 3px 12px; border-radius: 12px; font-size: 12px; font-weight: 700; text-transform: uppercase; }
    .status-pending { background: #fff8e1; color: #f9a825; } .status-confirmed { background: #e3f2fd; color: #1565c0; }
    .status-shipped { background: #e8f5e9; color: #2e7d32; } .status-delivered { background: #e8f5e9; color: #1b5e20; } .status-cancelled { background: #ffebee; color: #c62828; }
    .detail-grid { display: grid; grid-template-columns: 1fr 320px; gap: 20px; align-items: start; }
    @media (max-width: 768px) { .detail-grid { grid-template-columns: 1fr; } }
    .side-cards { display: flex; flex-direction: column; gap: 16px; }
    .order-item { display: flex; align-items: center; gap: 12px; padding: 10px 0; }
    .item-icon { font-size: 28px; }
    .item-info { flex: 1; } .item-title { font-weight: 600; font-size: 14px; } .item-author { color: #888; font-size: 12px; }
    .item-qty { color: #666; } .item-price { font-weight: 700; color: #3949ab; min-width: 70px; text-align: right; }
    .totals { padding-top: 12px; }
    .total-row { display: flex; justify-content: space-between; padding: 6px 0; }
    .total-row.final { font-size: 18px; border-top: 1px solid #eee; padding-top: 10px; }
    .pay-completed { color: #4caf50; font-weight: 600; } .pay-pending { color: #f9a825; } .pay-refunded { color: #9c27b0; } .pay-failed { color: #f44336; }
    .warn { color: #f9a825; }
  `]
})
export class OrderDetailComponent implements OnInit {
  order: OrderResponse | null = null;
  loading = true;
  constructor(private route: ActivatedRoute, private orderService: OrderService, private snack: MatSnackBar, private cdr: ChangeDetectorRef) {}
  ngOnInit() {
    this.route.params.subscribe(p => {
      this.orderService.getById(+p['id']).subscribe({
        next: o => { this.order = o; this.loading = false; this.cdr.detectChanges(); },
        error: () => { this.loading = false; this.cdr.detectChanges(); }
      });
    });
  }
  cancel() {
    this.orderService.cancel(this.order!.orderId).subscribe({
      next: o => { this.order = o; this.snack.open('Order cancelled', '', { duration: 2000 }); this.cdr.detectChanges(); },
      error: (e) => this.snack.open(e.error?.message ?? 'Cannot cancel', '', { duration: 3000 })
    });
  }
  buyAgain() {
    this.orderService.buyAgain(this.order!.orderId).subscribe({ next: () => this.snack.open('Items added to cart!', '', { duration: 2000 }), error: () => this.snack.open('Failed', '', { duration: 2000 }) });
  }
}
