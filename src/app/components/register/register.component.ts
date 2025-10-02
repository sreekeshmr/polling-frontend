import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { RegisterRequest } from '../../models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="row justify-content-center">
      <div class="col-md-6">
        <div class="card">
          <div class="card-header">
            <h4 class="mb-0">Register</h4>
          </div>
          <div class="card-body">
            <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
              <div class="mb-3">
                <label for="email" class="form-label">Email</label>
                <input
                  type="email"
                  id="email"
                  class="form-control"
                  formControlName="email"
                  [class.is-invalid]="registerForm.get('email')?.invalid && registerForm.get('email')?.touched"
                  placeholder="Enter your email">
                <div class="invalid-feedback" *ngIf="registerForm.get('email')?.errors?.['required']">
                  Email is required
                </div>
                <div class="invalid-feedback" *ngIf="registerForm.get('email')?.errors?.['email']">
                  Please enter a valid email
                </div>
              </div>

              <div class="mb-3">
                <label for="password" class="form-label">Password</label>
                <input
                  type="password"
                  id="password"
                  class="form-control"
                  formControlName="password"
                  [class.is-invalid]="registerForm.get('password')?.invalid && registerForm.get('password')?.touched"
                  placeholder="Enter your password">
                <div class="invalid-feedback" *ngIf="registerForm.get('password')?.errors?.['required']">
                  Password is required
                </div>
                <div class="invalid-feedback" *ngIf="registerForm.get('password')?.errors?.['minlength']">
                  Password must be at least 6 characters
                </div>
              </div>

              <div class="mb-3">
                <button
                  type="submit"
                  class="btn btn-primary w-100"
                  [disabled]="registerForm.invalid">
                  Register
                </button>
              </div>

              <div class="text-center">
                <a routerLink="/login">Already have an account? Login here</a>
              </div>

              <div *ngIf="errorMessage" class="alert alert-danger mt-3">
                {{ errorMessage }}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
  registerForm: FormGroup;
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      const registerData: RegisterRequest = this.registerForm.value;
      
      this.authService.register(registerData).subscribe({
        next: () => {
          this.router.navigate(['/polls']);
        },
        error: (error) => {
          this.errorMessage = error.error?.message || 'Registration failed';
        }
      });
    }
  }
}