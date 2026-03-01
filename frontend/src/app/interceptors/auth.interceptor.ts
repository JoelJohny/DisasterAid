import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';

/**
 * AUTHENTICATION INTERCEPTOR
 * 
 * This is a functional HTTP interceptor (new Angular approach).
 * 
 * WHAT IT DOES:
 * 1. Intercepts ALL outgoing HTTP requests
 * 2. Adds Authorization header with JWT token
 * 3. Handles 401 (Unauthorized) errors globally
 * 
 * HOW IT WORKS:
 * - Runs automatically for every HTTP request
 * - Clones request and adds token to headers
 * - If backend returns 401, automatically logs out user
 * 
 * WHY USE INTERCEPTORS:
 * - Avoids adding auth headers manually to every request
 * - Centralized error handling
 * - Cleaner code in components/services
 */

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    // Inject services (functional approach)
    const authService = inject(AuthService);
    const router = inject(Router);

    // Get token from AuthService
    const token = authService.getToken();

    // Clone request and add Authorization header if token exists
    let authReq = req;

    if (token) {
        authReq = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        });

        console.log('🔒 Added auth token to request:', req.url);
    }

    // Pass the cloned request to the next handler
    return next(authReq).pipe(
        catchError(error => {
            // Handle 401 Unauthorized errors
            if (error.status === 401) {
                console.log('🚫 Unauthorized! Logging out...');

                // Token is invalid or expired - logout user
                authService.logout();
                router.navigate(['/login']);
            }

            // Re-throw error so component can handle it too
            return throwError(() => error);
        })
    );
};
