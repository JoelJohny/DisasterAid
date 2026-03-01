import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { authGuard, guestGuard } from './guards/auth.guard';

/**
 * APPLICATION ROUTES
 * 
 * PROTECTED ROUTES (require authentication):
 * - Dashboard: Uses authGuard to protect from unauthorized access
 * 
 * GUEST ROUTES (redirect if already logged in):
 * - Login/Register: Uses guestGuard to redirect authenticated users
 * 
 * HOW GUARDS WORK:
 * - authGuard: Checks if user is authenticated, redirects to /login if not
 * - guestGuard: Checks if user is NOT authenticated, redirects to / if logged in
 */

export const routes: Routes = [
    // Default route - protected
    {
        path: '',
        component: DashboardComponent,
        canActivate: [authGuard]  // Must be logged in
    },

    // Dashboard - protected
    {
        path: 'dashboard',
        component: DashboardComponent,
        canActivate: [authGuard]  // Must be logged in
    },

    // Login - guest only
    {
        path: 'login',
        component: LoginComponent,
        canActivate: [guestGuard]  // Redirect if already logged in
    },

    // Register - guest only
    {
        path: 'register',
        component: RegisterComponent,
        canActivate: [guestGuard]  // Redirect if already logged in
    },

    // Wildcard route - 404 (you can create a NotFound component later)
    {
        path: '**',
        redirectTo: ''
    }
];

