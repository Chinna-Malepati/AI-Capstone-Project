import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { CartService } from '../../services/cart.service';
import { CartResponse, CartItemResponse } from '../../models/models';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule, MatDividerModule],
  template: `
    <h1 class="page-heading">🛒 Your Cart</h1>
    @if (loading) { <div class="spinner-overlay"><mat-spinner></mat-spinner></div> }
    @else if (!cart || cart.items.length === 0) {
      <div class="empty-cart">
        <mat-icon class="empty-icon">shopping_cart</mat-icon>
        <h2>Your cart is empty</h2>
        <p>Browse books and add them to your cart.</p>
        <a mat-raised-button color="primary" routerLink="/products">Browse Books</a>
      </div>
    } @else {
      <div class="cart-layout">
        <div class="cart-items">
          @for (item of cart.items; track item.cartItemId) {
            <mat-card class="cart-item">
              <div class="item-content">
                <div class="book-thumb">📖</div>
                <div class="item-details">
                  <div class="item-title">{{ item.product.title }}</div>
                  <div class="item-author">{{ item.product.author }}</div>
                  <div class="item-price">₹{{ item.priceAtAdd }} each</div>
                </div>
                <div class="item-controls">
                  <button mat-icon-button (click)="updateQty(item, item.quantity - 1)" [disabled]="item.quantity <= 1"><mat-icon>remove</mat-icon></button>
                  <span class="qty">{{ item.quantity }}</span>
                  <button mat-icon-button (click)="updateQty(item, item.quantity + 1)"><mat-icon>add</mat-icon></button>
                </div>
                <div class="item-subtotal">₹{{ item.subtotal }}</div>
                <button mat-icon-button color="warn" (click)="removeItem(item.cartItemId)"><mat-icon>delete</mat-icon></button>
              </div>
            </mat-card>
          }
        </div>
        <mat-card class="cart-summary">
          <h2>Order Summary</h2>
          <mat-divider></mat-divider>
          <div class="summary-row"><span>Items ({{ cart.itemCount }})</span><span>₹{{ cart.subtotal }}</span></div>
          <div class="summary-row"><span>Shipping</span><span class="free">FREE</span></div>
          <mat-divider></mat-divider>
          <div class="summary-row total"><strong>Total</strong><strong>₹{{ cart.subtotal }}</strong></div>
          <a mat-raised-button color="primary" routerLink="/checkout" class="checkout-btn">Proceed to Checkout</a>
          <button mat-stroked-button color="warn" (click)="clearCart()" style="width:100%;margin-top:8px">Clear Cart</button>
        </mat-card>
      </div>
    }
  `,
  styles: [`
    .page-heading { font-size: 26px; font-weight: 700; color: #1a237e; margin-bottom: 20px; }
    .empty-cart { text-align: center; padding: 60px 20px; }
    .empty-icon { font-size: 64px; width: 64px; height: 64px; color: #ccc; }
    .cart-layout { display: grid; grid-template-columns: 1fr 320px; gap: 24px; align-items: start; }
    @media (max-width: 768px) { .cart-layout { grid-template-columns: 1fr; } }
    .cart-items { display: flex; flex-direction: column; gap: 12px; }
    .cart-item { padding: 12px; }
    .item-content { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .book-thumb { font-size: 36px; width: 50px; text-align: center; }
    .item-details { flex: 1; min-width: 120px; }
    .item-title { font-weight: 600; font-size: 14px; }
    .item-author { color: #888; font-size: 12px; }
    .item-price { color: #3949ab; font-size: 13px; }
    .item-controls { display: flex; align-items: center; gap: 4px; }
    .qty { font-size: 16px; font-weight: 600; min-width: 24px; text-align: center; }
    .item-subtotal { font-weight: 700; color: #1a237e; min-width: 60px; text-align: right; }
    .cart-summary { padding: 20px; }
    .summary-row { display: flex; justify-content: space-between; padding: 10px 0; font-size: 15px; }
    .summary-row.total { font-size: 18px; }
    .free { color: #4caf50; font-weight: 600; }
    .checkout-btn { width: 100%; margin-top: 16px; }
  `]
})
export class CartComponent implements OnInit {
  cart: CartResponse | null = null;
  loading = true;
  constructor(private cartService: CartService, private snack: MatSnackBar, private cdr: ChangeDetectorRef) {}
  ngOnInit() { this.loadCart(); }
  loadCart() {
    this.loading = true;
    this.cartService.getCart().subscribe({
      next: c => { this.cart = c; this.loading = false; this.cdr.detectChanges(); },
      error: () => { this.loading = false; this.cdr.detectChanges(); }
    });
  }
  updateQty(item: CartItemResponse, qty: number) {
    if (qty < 1) return;
    this.cartService.updateItem(item.cartItemId, qty).subscribe({
      next: c => { this.cart = c; this.cdr.detectChanges(); },
      error: (e) => this.snack.open(e.error?.message ?? 'Error', '', { duration: 2000 })
    });
  }
  removeItem(id: number) { this.cartService.removeItem(id).subscribe(c => { this.cart = c; this.cdr.detectChanges(); }); }
  clearCart() { this.cartService.clearCart().subscribe(() => this.loadCart()); }
}
