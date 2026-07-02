import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatStepperModule } from '@angular/material/stepper';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AddressService } from '../../services/address.service';
import { OrderService } from '../../services/order.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { AddressResponse, CartResponse, OrderResponse } from '../../models/models';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ReactiveFormsModule, MatCardModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatRadioModule, MatIconModule, MatDividerModule, MatStepperModule, MatSnackBarModule],
  template: `
    <h1 class="page-heading">🧾 Checkout</h1>

    <!-- SUCCESS SCREEN (replaces stepper after payment) -->
    @if (paymentDone) {
      <div class="success-screen">
        <mat-icon class="success-icon">check_circle</mat-icon>
        <h2>Order Confirmed! 🎉</h2>
        <p>Order <strong>#{{ placedOrder?.orderId }}</strong> has been placed and payment confirmed.</p>
        <p class="muted">Your cart has been cleared. You earned gift points for this purchase!</p>
        <div class="success-actions">
          <a mat-raised-button color="primary" routerLink="/orders">View My Orders</a>
          <a mat-stroked-button routerLink="/products" style="margin-left:12px">Continue Shopping</a>
        </div>
      </div>
    } @else {
      <mat-stepper #stepper linear>
        <!-- Step 1: Address -->
        <mat-step label="Delivery Address">
          <div class="step-content">
            @if (addresses.length === 0) {
              <p>No saved addresses. <a routerLink="/addresses">Add one first</a></p>
            } @else {
              <mat-radio-group [(ngModel)]="selectedAddressId" class="address-group">
                @for (a of addresses; track a.addressId) {
                  <mat-card class="address-card" [class.selected]="selectedAddressId === a.addressId">
                    <mat-radio-button [value]="a.addressId">
                      <strong>{{ a.fullName }}</strong> @if (a.isDefault) { <span class="default-badge">Default</span> }<br>
                      {{ a.addressLine1 }}, {{ a.city }}, {{ a.state }} - {{ a.postalCode }}<br>
                      {{ a.country }} · {{ a.phoneNumber }}
                    </mat-radio-button>
                  </mat-card>
                }
              </mat-radio-group>
            }
            <div class="gift-row">
              <mat-form-field appearance="outline">
                <mat-label>Gift Points to use (Available: {{ availablePoints | number:'1.0-0' }})</mat-label>
                <input matInput type="number" [(ngModel)]="giftPointsToUse" [max]="availablePoints" min="0">
              </mat-form-field>
            </div>
            <button mat-raised-button color="primary" matStepperNext [disabled]="!selectedAddressId || placing" (click)="placeOrder(stepper)">
              {{ placing ? 'Placing Order...' : 'Place Order' }}
            </button>
          </div>
        </mat-step>

        <!-- Step 2: Payment -->
        <mat-step label="Payment">
          @if (placedOrder) {
            <div class="step-content">
              <div class="order-summary">
                <h3>Order #{{ placedOrder.orderId }}</h3>
                <div class="summary-row"><span>Total</span><span>₹{{ placedOrder.totalAmount }}</span></div>
                <div class="summary-row"><span>Gift Points Used</span><span>-₹{{ placedOrder.giftPointsUsed }}</span></div>
                <div class="summary-row total"><strong>Final Amount</strong><strong>₹{{ placedOrder.finalAmount }}</strong></div>
              </div>
              <mat-divider style="margin:16px 0"></mat-divider>
              <form [formGroup]="paymentForm" (ngSubmit)="confirmPayment()">
                <mat-form-field appearance="outline" class="full">
                  <mat-label>Payment Method</mat-label>
                  <mat-select formControlName="paymentMethod">
                    <mat-option value="CREDIT_CARD">Credit Card</mat-option>
                    <mat-option value="DEBIT_CARD">Debit Card</mat-option>
                    <mat-option value="UPI">UPI</mat-option>
                    <mat-option value="WALLET">Wallet</mat-option>
                  </mat-select>
                </mat-form-field>
                @if (paymentForm.get('paymentMethod')?.value === 'CREDIT_CARD' || paymentForm.get('paymentMethod')?.value === 'DEBIT_CARD') {
                  <mat-form-field appearance="outline" class="full">
                    <mat-label>Last 4 digits of card</mat-label>
                    <input matInput formControlName="cardLastFourDigits" maxlength="4">
                  </mat-form-field>
                }
                <mat-form-field appearance="outline" class="full">
                  <mat-label>Transaction ID</mat-label>
                  <input matInput formControlName="transactionId" placeholder="e.g. TXN123456">
                </mat-form-field>
                <button mat-raised-button color="primary" type="submit" [disabled]="paymentForm.invalid || paying">
                  {{ paying ? 'Processing...' : 'Confirm Payment ₹' + placedOrder.finalAmount }}
                </button>
              </form>
            </div>
          } @else {
            <div class="step-content">
              <p>Please complete Step 1 first.</p>
              <button mat-button matStepperPrevious>Back</button>
            </div>
          }
        </mat-step>
      </mat-stepper>
    }
  `,
  styles: [`
    .page-heading { font-size: 26px; font-weight: 700; color: #1a237e; margin-bottom: 20px; }
    .step-content { padding: 20px 0; max-width: 600px; }
    .address-group { display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px; }
    .address-card { padding: 12px 16px; cursor: pointer; } .address-card.selected { border: 2px solid #3949ab; }
    .default-badge { background: #e8eaf6; color: #3949ab; padding: 1px 8px; border-radius: 10px; font-size: 11px; margin-left: 8px; }
    .gift-row { margin: 16px 0; }
    .order-summary { background: #f7f8fa; padding: 16px; border-radius: 8px; }
    .summary-row { display: flex; justify-content: space-between; padding: 6px 0; }
    .summary-row.total { font-size: 18px; border-top: 1px solid #eee; padding-top: 10px; }
    .full { width: 100%; margin-bottom: 12px; }
    .success-screen { text-align: center; padding: 60px 20px; max-width: 500px; margin: 0 auto; }
    .success-icon { font-size: 72px; width: 72px; height: 72px; color: #4caf50; }
    .success-screen h2 { font-size: 28px; color: #1a237e; margin: 16px 0 8px; }
    .success-screen p { color: #444; margin-bottom: 8px; }
    .muted { color: #888; font-size: 13px; }
    .success-actions { margin-top: 24px; }
  `]
})
export class CheckoutComponent implements OnInit {
  addresses: AddressResponse[] = [];
  cart: CartResponse | null = null;
  placedOrder: OrderResponse | null = null;
  selectedAddressId: number | null = null;
  giftPointsToUse = 0;
  availablePoints = 0;
  placing = false;
  paying = false;
  paymentDone = false;
  paymentForm: any;

  constructor(
    private addressService: AddressService, private orderService: OrderService,
    private cartService: CartService, private auth: AuthService,
    private router: Router, private snack: MatSnackBar, private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.paymentForm = this.fb.group({
      paymentMethod: ['', Validators.required],
      transactionId: ['', Validators.required],
      cardLastFourDigits: ['']
    });
  }

  ngOnInit() {
    this.addressService.getAll().subscribe(a => {
      this.addresses = a;
      const def = a.find(x => x.isDefault);
      if (def) this.selectedAddressId = def.addressId;
      this.cdr.detectChanges();
    });
    this.cartService.getCart().subscribe(c => { this.cart = c; this.cdr.detectChanges(); });
    this.availablePoints = this.auth.currentUser()?.giftPoints ?? 0;
  }

  placeOrder(stepper: any) {
    if (!this.selectedAddressId) return;
    this.placing = true;
    this.orderService.placeOrder({ addressId: this.selectedAddressId, giftPointsToUse: this.giftPointsToUse }).subscribe({
      next: order => {
        this.placedOrder = order;
        this.placing = false;
        this.cdr.detectChanges();
        stepper.next();
      },
      error: (e) => {
        this.placing = false;
        this.cdr.detectChanges();
        this.snack.open(e.error?.message ?? 'Failed to place order', '', { duration: 3000 });
      }
    });
  }

  confirmPayment() {
    if (!this.placedOrder) return;
    this.paying = true;
    const val = this.paymentForm.value;
    this.orderService.confirmPayment(this.placedOrder.orderId, {
      paymentMethod: val.paymentMethod!,
      transactionId: val.transactionId!,
      cardLastFourDigits: val.cardLastFourDigits ?? undefined
    }).subscribe({
      next: () => {
        this.paying = false;
        this.paymentDone = true;  // show success screen instead of stepper
        this.cdr.detectChanges();
      },
      error: (e) => {
        this.paying = false;
        this.snack.open(e.error?.message ?? 'Payment failed', '', { duration: 3000 });
      }
    });
  }
}
