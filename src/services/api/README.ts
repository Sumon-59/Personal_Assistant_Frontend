/**
 * API SERVICE SETUP GUIDE
 *
 * This document explains how the API service layer is structured and how to use it.
 *
 * ARCHITECTURE OVERVIEW
 * =====================
 *
 * The API service is organized into multiple layers:
 *
 * 1. Core HTTP Client (client.ts)
 *    - Axios instance with baseURL configuration
 *    - Request/response interceptors
 *    - Automatic token refresh on 401
 *    - Token management (localStorage)
 *
 * 2. Error Handling (error.ts)
 *    - ApiError class with helper methods
 *    - parseApiError() utility
 *    - User-friendly error messages
 *    - Error type detection (network, auth, validation, etc.)
 *
 * 3. Validation Schemas (validation.ts)
 *    - Zod schemas for all API response types
 *    - Type-safe response parsing
 *    - Runtime data validation
 *
 * 4. Service Layer (*.service.ts)
 *    - Domain-specific services (Auth, Expenses, etc.)
 *    - Type-safe API calls
 *    - Request/response validation
 *    - Centralized error handling
 *
 * 5. Hooks (useApiError.ts)
 *    - useApiError() - handle errors with toasts
 *    - useApiSuccess() - handle success responses
 *    - useHandleApi() - combined hook
 *
 * ENVIRONMENT SETUP
 * =================
 *
 * Add to your .env.local:
 *   NEXT_PUBLIC_API_URL=http://localhost:3001/api
 *
 * Or for production:
 *   NEXT_PUBLIC_API_URL=https://api.example.com/api
 *
 * USAGE EXAMPLES
 * ==============
 *
 * Example 1: Basic API Call with Error Handling
 * -----------------------------------------------
 *
 * import { expensesService, parseApiError } from '@/services/api';
 * import { useHandleApi } from '@/hooks/useApiError';
 *
 * export function ExpenseForm() {
 *   const { handleError, handleSuccess } = useHandleApi();
 *
 *   const handleSubmit = async (data) => {
 *     try {
 *       const expense = await expensesService.create(data);
 *       handleSuccess('Expense created!');
 *       // Continue processing...
 *     } catch (error) {
 *       handleError(error);
 *     }
 *   };
 *
 *   return <form onSubmit={handleSubmit}> ... </form>;
 * }
 *
 *
 * Example 2: Using with React Query Mutations
 * ------------------------------------------
 *
 * import { useMutation } from '@tanstack/react-query';
 * import { authService } from '@/services/api';
 * import { useHandleApi } from '@/hooks/useApiError';
 *
 * export function LoginForm() {
 *   const { handleError, handleSuccess } = useHandleApi();
 *
 *   const mutation = useMutation({
 *     mutationFn: (credentials) => authService.login(credentials),
 *     onSuccess: () => {
 *       handleSuccess('Login successful!');
 *       router.push('/dashboard');
 *     },
 *     onError: (error) => {
 *       handleError(error); // Shows toast automatically
 *     },
 *   });
 *
 *   return <button onClick={() => mutation.mutate(data)}>Login</button>;
 * }
 *
 *
 * Example 3: Accessing User-Friendly Error Messages
 * -----------------------------------------------
 *
 * import { parseApiError } from '@/services/api';
 *
 * try {
 *   await someApiCall();
 * } catch (error) {
 *   const apiError = parseApiError(error);
 *
 *   // Different error types
 *   if (apiError.isNetworkError()) {
 *     // Handle network error
 *   } else if (apiError.isUnauthorized()) {
 *     // Handle 401 - session expired
 *   } else if (apiError.isValidationError()) {
 *     // Handle 400 - validation failed
 *     console.log(apiError.details);
 *   }
 *
 *   // Always get user-friendly message
 *   console.log(apiError.getUserFriendlyMessage());
 * }
 *
 *
 * Example 4: Manual Token Management (if needed)
 * -------------------------------------------
 *
 * import { authService } from '@/services/api';
 *
 * // Get access token programmatically
 * const token = authService.getAccessToken();
 *
 * // Clear tokens on logout
 * authService.clearTokens();
 *
 *
 * Example 5: Response Validation
 * ----------------------------
 *
 * import { validateResponse, expenseSchema, type Expense } from '@/services/api';
 *
 * const rawData = await fetch('/api/expense').then(r => r.json());
 *
 * try {
 *   const validExpense: Expense = validateResponse(rawData, expenseSchema);
 * } catch (error) {
 *   // Handle validation error
 *   console.error('Invalid expense data:', error.message);
 * }
 *
 *
 * AVAILABLE SERVICES
 * ==================
 *
 * Auth Service
 * -----------
 * - authService.register(data)
 * - authService.login(data)
 * - authService.guestLogin(data)
 * - authService.validatePremiumCode(data)
 * - authService.redeemPremiumCode(data)
 * - authService.logout()
 * - authService.getCurrentUser()
 * - authService.getAccessToken()
 * - authService.clearTokens()
 *
 * Expenses Service
 * ---------------
 * - expensesService.getList(params?)
 * - expensesService.getById(id)
 * - expensesService.create(data)
 * - expensesService.update(id, data)
 * - expensesService.delete(id)
 * - expensesService.getStats(params?)
 *
 * Market Prices Service
 * --------------------
 * - marketPricesService.getPrices(params?)
 * - marketPricesService.getPrice(symbol, currency?)
 * - marketPricesService.getHistory(symbol, params?)
 * - marketPricesService.getSymbols()
 * - marketPricesService.searchSymbols(query)
 *
 * Subscriptions Service
 * --------------------
 * - subscriptionsService.getList(params?)
 * - subscriptionsService.getById(id)
 * - subscriptionsService.create(data)
 * - subscriptionsService.update(id, data)
 * - subscriptionsService.delete(id)
 * - subscriptionsService.getStats(params?)
 * - subscriptionsService.setReminder(id, daysBeforeExpiry)
 *
 * Usage Service
 * -----------
 * - usageService.getEntries(params?)
 * - usageService.getEntry(id)
 * - usageService.createEntry(data)
 * - usageService.updateEntry(id, data)
 * - usageService.deleteEntry(id)
 * - usageService.getReport(params?)
 * - usageService.getDailyUsage(params?)
 * - usageService.getStats(params?)
 *
 *
 * TOKEN REFRESH FLOW
 * =================
 *
 * The API client automatically handles JWT token refresh:
 *
 * 1. Request is made with access token in Authorization header
 * 2. If response is 401 (unauthorized):
 *    - Token refresh request is sent to /auth/refresh
 *    - New access token is received and stored
 *    - Original request is retried with new token
 * 3. If refresh fails:
 *    - User is redirected to /login
 *    - Tokens are cleared
 *
 * Multiple concurrent requests don't trigger multiple refresh attempts.
 *
 *
 * ERROR HANDLING BEST PRACTICES
 * =============================
 *
 * 1. Always wrap API calls in try-catch
 * 2. Use handleError() hook to automatically show toasts
 * 3. For validation errors, access apiError.details
 * 4. Check error type for context-specific handling
 * 5. User-friendly messages are automatically generated
 *
 *
 * DEBUGGING
 * =========
 *
 * To see API requests/responses:
 * - Open Browser DevTools Network tab
 * - Filter by XHR requests
 * - Check request/response headers and body
 *
 * To debug errors:
 * - Check browser console for error messages
 * - Look at Redux DevTools (if using Redux)
 * - Check toast notifications
 *
 */

export {};
