import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

/**
 * REGISTER COMPONENT
 * 
 * Similar to LoginComponent but with additional validation.
 * Demonstrates password confirmation matching.
 */

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h1>Register</h1>
        <p class="subtitle">Create your DisasterAid account</p>

        <!-- Error Message -->
        @if (errorMessage()) {
          <div class="error-message">
            {{ errorMessage() }}
          </div>
        }

        <!-- Register Form -->
        <form (ngSubmit)="onSubmit()" #registerForm="ngForm">
          <div class="form-group">
            <label for="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              [(ngModel)]="name"
              required
              minlength="2"
              placeholder="John Doe"
              [disabled]="isLoading()"
            />
          </div>

          <div class="form-group">
            <label for="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              [(ngModel)]="email"
              required
              email
              placeholder="your@email.com"
              [disabled]="isLoading()"
            />
          </div>

          <div class="form-group">
            <label for="phone">Phone Number</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              [(ngModel)]="phone"
              required
              placeholder="+1 (555) 123-4567"
              [disabled]="isLoading()"
            />
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              [(ngModel)]="password"
              required
              minlength="6"
              placeholder="••••••••"
              [disabled]="isLoading()"
            />
            <small>Minimum 6 characters</small>
          </div>

          <div class="form-group">
            <label for="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              [(ngModel)]="confirmPassword"
              required
              placeholder="••••••••"
              [disabled]="isLoading()"
            />
            @if (password && confirmPassword && password !== confirmPassword) {
              <small class="error-text">Passwords do not match</small>
            }
          </div>

          <button 
            type="submit" 
            class="btn-primary"
            [disabled]="!registerForm.valid || password !== confirmPassword || isLoading()"
          >
            @if (isLoading()) {
              <span>Creating account...</span>
            } @else {
              <span>Register</span>
            }
          </button>
        </form>

        <p class="auth-footer">
          Already have an account? 
          <a routerLink="/login">Login here</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 1rem;
    }

    .auth-card {
      background: white;
      padding: 2rem;
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
      width: 100%;
      max-width: 400px;
    }

    h1 {
      margin: 0 0 0.5rem 0;
      color: #333;
      font-size: 2rem;
    }

    .subtitle {
      color: #666;
      margin: 0 0 2rem 0;
    }

    .error-message {
      background: #fee;
      color: #c33;
      padding: 0.75rem;
      border-radius: 6px;
      margin-bottom: 1rem;
      border-left: 4px solid #c33;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    label {
      display: block;
      margin-bottom: 0.5rem;
      color: #333;
      font-weight: 500;
    }

    input {
      width: 100%;
      padding: 0.75rem;
      border: 2px solid #ddd;
      border-radius: 6px;
      font-size: 1rem;
      transition: border-color 0.3s;
    }

    input:focus {
      outline: none;
      border-color: #667eea;
    }

    input:disabled {
      background: #f5f5f5;
      cursor: not-allowed;
    }

    small {
      display: block;
      margin-top: 0.25rem;
      color: #666;
      font-size: 0.875rem;
    }

    small.error-text {
      color: #c33;
    }

    .btn-primary {
      width: 100%;
      padding: 0.875rem;
      background: #667eea;
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.3s;
    }

    .btn-primary:hover:not(:disabled) {
      background: #5568d3;
    }

    .btn-primary:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .auth-footer {
      text-align: center;
      margin-top: 1.5rem;
      color: #666;
    }

    .auth-footer a {
      color: #667eea;
      text-decoration: none;
      font-weight: 600;
    }

    .auth-footer a:hover {
      text-decoration: underline;
    }
  `]
})
export class RegisterComponent {
  // Form fields
  name = '';
  email = '';
  phone = '';
  password = '';
  confirmPassword = '';

  // State management
  isLoading = signal(false);
  errorMessage = signal('');

  constructor(private authService: AuthService) { }

  onSubmit() {
    // Validate passwords match
    if (this.password !== this.confirmPassword) {
      this.errorMessage.set('Passwords do not match');
      return;
    }

    this.errorMessage.set('');
    this.isLoading.set(true);

    // Call AuthService register method
    this.authService.register(this.email, this.password, this.name, this.phone).subscribe({
      next: (response) => {
        console.log('✅ Registration successful:', response);
        this.isLoading.set(false);
        // Navigation is handled in AuthService
      },
      error: (error) => {
        console.error('❌ Registration failed:', error);
        this.isLoading.set(false);

        const message = error.error?.error || 'Registration failed. Please try again.';
        this.errorMessage.set(message);
      }
    });
  }
}
