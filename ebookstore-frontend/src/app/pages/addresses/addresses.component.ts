import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AddressService } from '../../services/address.service';
import { AddressResponse } from '../../models/models';

@Component({
  selector: 'app-addresses',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatCheckboxModule, MatIconModule, MatDialogModule, MatSnackBarModule, MatProgressSpinnerModule],
  template: `
    <h1 class="page-heading">📍 My Addresses</h1>
    <div class="addresses-layout">
      <!-- Address list -->
      <div class="address-list">
        @if (loading) { <mat-spinner diameter="40"></mat-spinner> }
        @else if (addresses.length === 0) { <p>No addresses saved yet.</p> }
        @else {
          @for (a of addresses; track a.addressId) {
            <mat-card class="address-card" [class.is-default]="a.isDefault">
              <mat-card-content>
                <div class="addr-header">
                  <span class="addr-type">{{ a.addressType }}</span>
                  @if (a.isDefault) { <span class="default-tag">✅ Default</span> }
                </div>
                <p><strong>{{ a.fullName }}</strong></p>
                <p>{{ a.addressLine1 }}</p>
                @if (a.addressLine2) { <p>{{ a.addressLine2 }}</p> }
                <p>{{ a.city }}, {{ a.state }} - {{ a.postalCode }}</p>
                <p>{{ a.country }}</p>
                <p>📞 {{ a.phoneNumber }}</p>
              </mat-card-content>
              <mat-card-actions>
                <button mat-button (click)="editAddress(a)"><mat-icon>edit</mat-icon> Edit</button>
                <button mat-button color="warn" (click)="deleteAddress(a.addressId)"><mat-icon>delete</mat-icon> Delete</button>
                @if (!a.isDefault) { <button mat-button (click)="setDefault(a.addressId)">Set Default</button> }
              </mat-card-actions>
            </mat-card>
          }
        }
      </div>

      <!-- Add/Edit Form -->
      <mat-card class="address-form-card">
        <mat-card-header><mat-card-title>{{ editingId ? 'Edit Address' : 'Add New Address' }}</mat-card-title></mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full"><mat-label>Full Name</mat-label><input matInput formControlName="fullName"></mat-form-field>
            <mat-form-field appearance="outline" class="full"><mat-label>Address Line 1</mat-label><input matInput formControlName="addressLine1"></mat-form-field>
            <mat-form-field appearance="outline" class="full"><mat-label>Address Line 2 (optional)</mat-label><input matInput formControlName="addressLine2"></mat-form-field>
            <div class="row">
              <mat-form-field appearance="outline" class="half"><mat-label>City</mat-label><input matInput formControlName="city"></mat-form-field>
              <mat-form-field appearance="outline" class="half"><mat-label>State</mat-label><input matInput formControlName="state"></mat-form-field>
            </div>
            <div class="row">
              <mat-form-field appearance="outline" class="half"><mat-label>Country</mat-label><input matInput formControlName="country"></mat-form-field>
              <mat-form-field appearance="outline" class="half"><mat-label>Postal Code</mat-label><input matInput formControlName="postalCode"></mat-form-field>
            </div>
            <mat-form-field appearance="outline" class="full"><mat-label>Phone Number</mat-label><input matInput formControlName="phoneNumber"></mat-form-field>
            <mat-form-field appearance="outline" class="full">
              <mat-label>Address Type</mat-label>
              <mat-select formControlName="addressType">
                <mat-option value="HOME">Home</mat-option>
                <mat-option value="WORK">Work</mat-option>
                <mat-option value="OTHER">Other</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-checkbox formControlName="isDefault">Set as default address</mat-checkbox>
            <div class="form-actions">
              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">{{ editingId ? 'Update' : 'Add Address' }}</button>
              @if (editingId) { <button mat-button type="button" (click)="cancelEdit()">Cancel</button> }
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-heading { font-size: 26px; font-weight: 700; color: #1a237e; margin-bottom: 20px; }
    .addresses-layout { display: grid; grid-template-columns: 1fr 400px; gap: 24px; align-items: start; }
    @media (max-width: 900px) { .addresses-layout { grid-template-columns: 1fr; } }
    .address-list { display: flex; flex-direction: column; gap: 14px; }
    .address-card { } .address-card.is-default { border: 2px solid #3949ab; }
    .addr-header { display: flex; gap: 10px; align-items: center; margin-bottom: 8px; }
    .addr-type { background: #e8eaf6; color: #3949ab; padding: 1px 10px; border-radius: 10px; font-size: 12px; font-weight: 600; }
    .default-tag { font-size: 13px; color: #4caf50; }
    .address-form-card { padding: 8px; }
    .full { width: 100%; margin-bottom: 8px; }
    .row { display: flex; gap: 10px; } .half { flex: 1; margin-bottom: 8px; }
    .form-actions { display: flex; gap: 10px; margin-top: 12px; }
  `]
})
export class AddressesComponent implements OnInit {
  addresses: AddressResponse[] = [];
  loading = false;
  editingId: number | null = null;
  form: any;

  constructor(private addressService: AddressService, private snack: MatSnackBar, private fb: FormBuilder, private cdr: ChangeDetectorRef) {
    this.form = this.fb.group({
      fullName: ['', Validators.required], addressLine1: ['', Validators.required], addressLine2: [''],
      city: ['', Validators.required], state: ['', Validators.required], country: ['', Validators.required],
      postalCode: ['', Validators.required], phoneNumber: ['', Validators.required],
      addressType: ['HOME', Validators.required], isDefault: [false]
    });
  }
  ngOnInit() { this.load(); }
  load() {
    this.loading = true;
    this.addressService.getAll().subscribe({
      next: a => { this.addresses = a; this.loading = false; this.cdr.detectChanges(); },
      error: () => { this.loading = false; this.cdr.detectChanges(); }
    });
  }

  onSubmit() {
    if (this.form.invalid) return;
    const val: any = this.form.value;
    const obs = this.editingId ? this.addressService.update(this.editingId, val) : this.addressService.add(val);
    obs.subscribe({ next: () => { this.snack.open(this.editingId ? 'Updated!' : 'Added!', '', { duration: 2000 }); this.form.reset({ addressType: 'HOME', isDefault: false }); this.editingId = null; this.load(); }, error: (e) => this.snack.open(e.error?.message ?? 'Error', '', { duration: 3000 }) });
  }

  editAddress(a: AddressResponse) { this.editingId = a.addressId; this.form.patchValue(a as any); }
  cancelEdit() { this.editingId = null; this.form.reset({ addressType: 'HOME', isDefault: false }); }
  deleteAddress(id: number) { this.addressService.delete(id).subscribe(() => { this.snack.open('Deleted', '', { duration: 2000 }); this.load(); }); }
  setDefault(id: number) { this.addressService.setDefault(id).subscribe(() => { this.snack.open('Default address updated', '', { duration: 2000 }); this.load(); }); }
}
