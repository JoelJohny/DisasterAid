import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * AUTHENTICATION GUARD
 * 
 * This is a functional route guard (new Angular approach).
 * 
 * WHAT IT DOES:
 * Protects routes from unauthorized access by checking if user is authenticated.
 * 
 * HOW IT WORKS:
 * 1. Check if user is authenticated (via AuthService)
 * 2. If YES: Allow access to the route
 * 3. If NO: Redirect to login page
 * 
 * USAGE IN ROUTES:
 * {
 *   path: 'dashboard',
 *   component: DashboardComponent,
 *   canActivate: [authGuard]  // <-- Add this
 * }
 * 
 * WHY USE GUARDS:
 * - Prevent unauthorized access to protected routes
 * - Better UX (redirect before loading component)
 * - Centralized authorization logic
 */

export const authGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    // Check if user is authenticated
    if (authService.isAuthenticated()) {
        console.log('✅ Auth guard: Access granted');
        return true;
    }

    // User is not authenticated - redirect to login
    console.log('❌ Auth guard: Access denied, redirecting to login');

    // Save the attempted URL for redirecting after login
    const returnUrl = state.url;
    router.navigate(['/login'], {
        queryParams: { returnUrl }
    });

    return false;
};

/**
 * GUEST GUARD
 * 
 * Opposite of authGuard - prevents authenticated users from accessing guest pages.
 * Useful for login/register pages.
 * 
 * USAGE:
 * {
 *   path: 'login',
 *   component: LoginComponent,
 *   canActivate: [guestGuard]  // <-- Redirects logged-in users away
 * }
 */

export const guestGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    // If user is already authenticated, redirect to home
    if (authService.isAuthenticated()) {
        console.log('✅ Guest guard: User already logged in, redirecting to home');
        router.navigate(['/']);
        return false;
    }

    // User is not authenticated - allow access to guest page
    console.log('✅ Guest guard: Access granted');
    return true;
};
