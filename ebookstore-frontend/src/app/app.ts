import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule],
  template: `
    <mat-toolbar color="primary" class="navbar">
      <span class="brand" routerLink="/">📚 BookStore</span>
      <span class="spacer"></span>
      <a mat-button routerLink="/products">Books</a>
      @if (auth.isLoggedIn()) {
        <a mat-button routerLink="/cart"><mat-icon>shopping_cart</mat-icon> Cart</a>
        <a mat-button routerLink="/orders">Orders</a>
        <button mat-button [matMenuTriggerFor]="userMenu">
          <mat-icon>account_circle</mat-icon> {{ auth.currentUser()?.firstName }}
        </button>
        <mat-menu #userMenu="matMenu">
          <a mat-menu-item routerLink="/addresses"><mat-icon>location_on</mat-icon> Addresses</a>
          <a mat-menu-item routerLink="/admin/products"><mat-icon>admin_panel_settings</mat-icon> Admin</a>
          <button mat-menu-item (click)="auth.logout()"><mat-icon>logout</mat-icon> Logout</button>
        </mat-menu>
      } @else {
        <a mat-button routerLink="/login">Login</a>
        <a mat-raised-button routerLink="/register">Register</a>
      }
    </mat-toolbar>
    <div class="container page-content">
      <router-outlet />
    </div>
    <footer class="footer">
      <div class="container">© 2025 BookStore — Built with Spring Boot &amp; Angular</div>
    </footer>
  `,
  styles: [`
    .navbar { position: sticky; top: 0; z-index: 100; }
    .brand { font-size: 20px; font-weight: 700; cursor: pointer; margin-right: 16px; }
    .spacer { flex: 1; }
    footer.footer { background: #3949ab; color: #fff; padding: 16px 0; text-align: center; font-size: 13px; }
  `]
})
export class AppComponent {
  constructor(public auth: AuthService) {}
}
