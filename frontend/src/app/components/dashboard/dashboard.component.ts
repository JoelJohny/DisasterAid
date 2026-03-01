import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

/**
 * DASHBOARD COMPONENT
 * 
 * This is a protected route example.
 * Only authenticated users can access this.
 * 
 * Demonstrates:
 * - Using AuthService to display user info
 * - Logout functionality
 * - Protected content
 */

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="dashboard">
      <header class="dashboard-header">
        <div class="container">
          <h1>🚨 DisasterAid Dashboard</h1>
          <div class="user-info">
            @if (authService.currentUser(); as user) {
              <span class="welcome">Welcome, {{ user.name }}!</span>
              <button (click)="logout()" class="btn-logout">
                Logout
              </button>
            }
          </div>
        </div>
      </header>

      <main class="dashboard-content">
        <div class="container">
          @if (authService.currentUser(); as user) {
            <div class="info-card">
              <h2>Your Profile</h2>
              <div class="profile-info">
                <p><strong>Name:</strong> {{ user.name }}</p>
                <p><strong>Email:</strong> {{ user.email }}</p>
                <p><strong>User ID:</strong> {{ user.id }}</p>
              </div>
            </div>

            <div class="info-card">
              <h2>🔒 Authentication Status</h2>
              <p>✅ You are successfully authenticated!</p>
              <p>This page is protected by the <code>authGuard</code>.</p>
              <p>Your JWT token is automatically included in all API requests via the HTTP interceptor.</p>
            </div>

            <div class="info-card">
              <h2>🎓 What You've Learned</h2>
              <ul>
                <li><strong>Backend:</strong> JWT tokens, bcrypt password hashing, auth middleware</li>
                <li><strong>Frontend:</strong> AuthService, HTTP Interceptor, Auth Guard</li>
                <li><strong>Security:</strong> Token-based authentication, protected routes, automatic token refresh</li>
              </ul>
            </div>
          }
        </div>
      </main>
    </div>
  `,
    styles: [`
    .dashboard {
      min-height: 100vh;
      background: #f5f7fa;
    }

    .dashboard-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 2rem 0;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 1rem;
    }

    .dashboard-header .container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }

    h1 {
      margin: 0;
      font-size: 1.75rem;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .welcome {
      font-weight: 500;
    }

    .btn-logout {
      background: rgba(255, 255, 255, 0.2);
      color: white;
      border: 2px solid white;
      padding: 0.5rem 1.5rem;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s;
    }

    .btn-logout:hover {
      background: white;
      color: #667eea;
    }

    .dashboard-content {
      padding: 2rem 0;
    }

    .info-card {
      background: white;
      padding: 2rem;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      margin-bottom: 1.5rem;
    }

    .info-card h2 {
      margin: 0 0 1rem 0;
      color: #333;
      font-size: 1.5rem;
    }

    .profile-info p {
      margin: 0.5rem 0;
      color: #666;
      font-size: 1.1rem;
    }

    .profile-info strong {
      color: #333;
    }

    code {
      background: #f0f0f0;
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
      font-family: 'Courier New', monospace;
      color: #667eea;
    }

    ul {
      margin: 1rem 0;
      padding-left: 1.5rem;
    }

    li {
      margin: 0.75rem 0;
      color: #666;
      line-height: 1.6;
    }

    li strong {
      color: #333;
    }
  `]
})
export class DashboardComponent {
    constructor(public authService: AuthService) { }

    logout() {
        this.authService.logout();
    }
}
