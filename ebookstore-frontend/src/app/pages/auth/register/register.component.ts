import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <div class="auth-wrapper">
      <mat-card class="auth-card">
        <mat-card-header><mat-card-title>Create Account 📚</mat-card-title></mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="row">
              <mat-form-field appearance="outline" class="half">
                <mat-label>First Name</mat-label>
                <input matInput formControlName="firstName">
                @if (form.get('firstName')?.hasError('required') && form.get('firstName')?.touched) {
                  <mat-error>Required</mat-error>
                }
              </mat-form-field>
              <mat-form-field appearance="outline" class="half">
                <mat-label>Last Name</mat-label>
                <input matInput formControlName="lastName">
                @if (form.get('lastName')?.hasError('required') && form.get('lastName')?.touched) {
                  <mat-error>Required</mat-error>
                }
              </mat-form-field>
            </div>
            <mat-form-field appearance="outline" class="full">
              <mat-label>Username</mat-label>
              <input matInput formControlName="username">
              @if (form.get('username')?.hasError('required') && form.get('username')?.touched) {
                <mat-error>Required</mat-error>
              }
            </mat-form-field>
            <mat-form-field appearance="outline" class="full">
              <mat-label>Email</mat-label>
              <input matInput formControlName="email">
              @if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
                <mat-error>Invalid email</mat-error>
              }
            </mat-form-field>
            <mat-form-field appearance="outline" class="full">
              <mat-label>Password</mat-label>
              <input matInput type="password" formControlName="password">
              @if (form.get('password')?.hasError('minlength') && form.get('password')?.touched) {
                <mat-error>Min 6 characters</mat-error>
              }
            </mat-form-field>
            <mat-form-field appearance="outline" class="full">
              <mat-label>Phone Number (optional)</mat-label>
              <input matInput formControlName="phoneNumber">
            </mat-form-field>
            @if (error) { <p class="error-message">{{ error }}</p> }
            <button mat-raised-button color="primary" type="submit" [disabled]="loading" class="full">
              @if (loading) { <mat-spinner diameter="20"></mat-spinner> } @else { Create Account }
            </button>
          </form>
        </mat-card-content>
        <mat-card-footer>
          <p class="center">Already have an account? <a routerLink="/login">Login</a></p>
        </mat-card-footer>
      </mat-card>
    </div>
  `,
  styles: [`
    .auth-wrapper { display: flex; justify-content: center; align-items: center; min-height: 70vh; }
    .auth-card { width: 100%; max-width: 480px; padding: 24px; }
    .full { width: 100%; margin-bottom: 12px; }
    .row { display: flex; gap: 12px; }
    .half { flex: 1; margin-bottom: 12px; }
    .center { text-align: center; margin-top: 12px; }
  `]
})
export class RegisterComponent {
  form: FormGroup;
  loading = false;
  error = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router, private snack: MatSnackBar) {
    this.form = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      phoneNumber: ['']
    });
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    this.auth.register(this.form.value).subscribe({
      next: () => { this.snack.open('Account created! Please login.', '', { duration: 3000 }); this.router.navigate(['/login']); },
      error: (e) => { this.error = e.error?.message ?? 'Registration failed'; this.loading = false; }
    });
  }
}
