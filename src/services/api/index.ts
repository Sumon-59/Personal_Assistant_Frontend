/**
 * API Services - Central export point for all API services
 */

export { apiClient } from './client';
export { authService } from './auth.service';
export { expensesService } from './expenses.service';
export { marketPricesService } from './market-prices.service';
export { subscriptionsService } from './subscriptions.service';
export { usageService } from './usage.service';

// Export validation schemas and types
export * from './validation';

// Export error handling utilities
export { ApiError, parseApiError, shouldShowErrorToast, isApiError } from './error';
export type { ApiErrorDetail } from './error';

/**
 * Usage Example:
 *
 * import { expensesService, usageService, parseApiError } from '@/services/api';
 *
 * export function MyComponent() {
 *   const { success, error } = useToast();
 *
 *   const loadExpenses = async () => {
 *     try {
 *       const expenses = await expensesService.getList({ page: 1 });
 *       success('Expenses loaded!');
 *     } catch (err) {
 *       const apiError = parseApiError(err);
 *       error(apiError.getUserFriendlyMessage());
 *     }
 *   };
 *
 *   return <button onClick={loadExpenses}>Load Expenses</button>;
 * }
 */
