import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from './services/auth.service';
import { User } from './models/user.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
      <div class="container">
        <a class="navbar-brand" routerLink="/">
          <i class="fas fa-poll me-2"></i>
          Polling System
        </a>
        
        <div class="navbar-nav ms-auto d-flex flex-row align-items-center">
          <!-- Always show Polls link -->
          <a class="nav-link me-3" routerLink="/polls" routerLinkActive="active">
            <i class="fas fa-list me-1"></i>
            Polls
          </a>
          
          <!-- Show admin options only when logged in AND user is admin -->
          <ng-container *ngIf="isLoggedIn()">
            <a *ngIf="isAdmin()" 
               class="nav-link me-3" 
               routerLink="/create-poll" 
               routerLinkActive="active">
              <i class="fas fa-plus-circle me-1"></i>
              Create Poll
            </a>
            
            <!-- User dropdown for logged in users -->
            <div class="nav-item">
              <a class="nav-link" href="#" (click)="logout(); $event.preventDefault()">
                <i class="fas fa-sign-out-alt me-1"></i>
                Logout ({{ currentUser?.email }})
                <span class="badge bg-secondary ms-1" *ngIf="isAdmin()">
                  Admin
                </span>
              </a>
            </div>
          </ng-container>
          
          <!-- Show login/register only when NOT logged in -->
          <ng-container *ngIf="!isLoggedIn()">
            <a class="nav-link me-3" routerLink="/login" routerLinkActive="active">
              <i class="fas fa-sign-in-alt me-1"></i>
              Login
            </a>
            <a class="nav-link" routerLink="/register" routerLinkActive="active">
              <i class="fas fa-user-plus me-1"></i>
              Register
            </a>
          </ng-container>
        </div>
      </div>
    </nav>

    <div class="container mt-4">
      <router-outlet></router-outlet>
    </div>
  `,
  styles: [`
    .navbar-brand {
      font-weight: bold;
    }
    
    .nav-link.active {
      font-weight: 600;
      color: #fff !important;
    }
    
    .nav-link {
      cursor: pointer;
    }
    
    .container {
      max-width: 1200px;
    }
  `]
})
export class AppComponent implements OnInit {
  currentUser: User | null = null;

  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    if (this.isLoggedIn()) {
      this.authService.getProfile().subscribe({
        error: (error) => {
          console.error('Error loading profile:', error);
          this.authService.clearSession();
        }
      });
    }
  }

  // Helper methods for template
  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  logout(): void {
    if (confirm('Are you sure you want to logout?')) {
      this.authService.logout().subscribe({
        next: () => {
          this.currentUser = null;
          this.router.navigate(['/login']);
        },
        error: () => {
          this.authService.clearSession();
          this.currentUser = null;
          this.router.navigate(['/login']);
        }
      });
    }
  }
}