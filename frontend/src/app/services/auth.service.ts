import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, of, BehaviorSubject } from 'rxjs';

/**
 * AUTHENTICATION SERVICE
 * 
 * This service manages all authentication state and operations.
 * 
 * KEY CONCEPTS:
 * 1. Signals: Angular's reactive state management
 * 2. LocalStorage: Persists token across page refreshes
 * 3. Observables: For async HTTP operations
 * 
 * FEATURES:
 * - Token storage in localStorage
 * - User state management with signals
 * - Automatic token verification on app load
 * - Login/Register/Logout functionality
 */

export interface User {
    id: number;
    email: string;
    name: string;
    phone?: string;
    role?: string;
}

interface AuthResponse {
    token: string;
    user: User;
    message?: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly API_URL = 'http://localhost:3000/api/auth';
    private readonly TOKEN_KEY = 'auth_token';

    // Reactive state using Angular signals
    // Signals automatically notify components when values change
    private userSignal = signal<User | null>(null);
    private loadingSignal = signal<boolean>(true);  // Loading state for initial verification

    // Public computed signals (read-only)
    public currentUser = this.userSignal.asReadonly();
    public isLoading = this.loadingSignal.asReadonly();

    // Computed signal - automatically updates when userSignal changes
    public isAuthenticated = computed(() => this.userSignal() !== null);

    constructor(
        private http: HttpClient,
        private router: Router
    ) {
        // On service initialization, check if user is already logged in
        this.verifyToken();
    }

    /**
     * REGISTER NEW USER
     * 
     * 1. Send registration data to backend
     * 2. Store received token
     * 3. Update user state
     * 4. Navigate to home
     */
    register(email: string, password: string, name: string, phone: string): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.API_URL}/register`, {
            email,
            password,
            name,
            phone
        }).pipe(
            tap(response => {
                // Store token and update state
                this.setToken(response.token);
                this.userSignal.set(response.user);
                this.router.navigate(['/']);
            }),
            catchError(error => {
                console.error('Registration error:', error);
                throw error;
            })
        );
    }

    /**
     * LOGIN USER
     * 
     * 1. Send credentials to backend
     * 2. Store received token
     * 3. Update user state
     * 4. Navigate to home
     */
    login(email: string, password: string): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.API_URL}/login`, {
            email,
            password
        }).pipe(
            tap(response => {
                // Store token and update state
                this.setToken(response.token);
                this.userSignal.set(response.user);
                this.router.navigate(['/']);
            }),
            catchError(error => {
                console.error('Login error:', error);
                throw error;
            })
        );
    }

    /**
     * LOGOUT USER
     * 
     * 1. Remove token from localStorage
     * 2. Clear user state
     * 3. Navigate to login
     */
    logout(): void {
        this.removeToken();
        this.userSignal.set(null);
        this.router.navigate(['/login']);
    }

    /**
     * VERIFY TOKEN
     * 
     * Called when app loads to check if user is still authenticated.
     * If token is valid, restore user state.
     * If token is invalid/expired, clear authentication.
     */
    private verifyToken(): void {
        const token = this.getToken();

        if (!token) {
            this.loadingSignal.set(false);
            return;
        }

        // Verify token with backend
        this.http.post<{ valid: boolean; user?: User }>(`${this.API_URL}/verify`, {})
            .pipe(
                tap(response => {
                    if (response.valid && response.user) {
                        this.userSignal.set(response.user);
                    } else {
                        this.removeToken();
                    }
                }),
                catchError(() => {
                    // Token verification failed - clear auth
                    this.removeToken();
                    return of(null);
                })
            )
            .subscribe(() => {
                this.loadingSignal.set(false);
            });
    }

    /**
     * TOKEN MANAGEMENT
     * 
     * LocalStorage persists data across page refreshes.
     * This keeps users logged in even after closing the browser.
     */

    public getToken(): string | null {
        return localStorage.getItem(this.TOKEN_KEY);
    }

    private setToken(token: string): void {
        localStorage.setItem(this.TOKEN_KEY, token);
    }

    private removeToken(): void {
        localStorage.removeItem(this.TOKEN_KEY);
    }

    /**
     * GET USER PROFILE
     * 
     * Fetch current user's profile from the backend.
     * This is an example of a protected API call.
     */
    getProfile(): Observable<{ user: User }> {
        return this.http.get<{ user: User }>(`${this.API_URL}/profile`);
    }
}
