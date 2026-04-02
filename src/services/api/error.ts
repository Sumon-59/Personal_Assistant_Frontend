import axios from 'axios';

export interface ApiErrorDetail {
  statusCode: number;
  message: string;
  error?: string;
  details?: Record<string, any>;
}

export class ApiError extends Error {
  statusCode: number;
  error?: string;
  details?: Record<string, any>;

  constructor(detail: ApiErrorDetail) {
    super(detail.message);
    this.statusCode = detail.statusCode;
    this.error = detail.error;
    this.details = detail.details;
    this.name = 'ApiError';
  }

  isNetworkError(): boolean {
    return this.statusCode === 0 || !this.statusCode;
  }

  isUnauthorized(): boolean {
    return this.statusCode === 401;
  }

  isForbidden(): boolean {
    return this.statusCode === 403;
  }

  isNotFound(): boolean {
    return this.statusCode === 404;
  }

  isValidationError(): boolean {
    return this.statusCode === 400;
  }

  isServerError(): boolean {
    return this.statusCode >= 500;
  }

  getUserFriendlyMessage(): string {
    if (this.isNetworkError()) {
      return 'Network error. Please check your connection.';
    }

    if (this.isUnauthorized()) {
      return 'Your session has expired. Please login again.';
    }

    if (this.isForbidden()) {
      return 'You do not have permission to perform this action.';
    }

    if (this.isNotFound()) {
      return 'The requested resource was not found.';
    }

    if (this.isServerError()) {
      return 'Server error. Please try again later.';
    }

    return this.message || 'An error occurred. Please try again.';
  }
}

/**
 * Parse Axios error and convert to ApiError
 */
export function parseApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    const statusCode = error.response?.status || 0;

    return new ApiError({
      statusCode,
      message: data?.message || error.message || 'An error occurred',
      error: data?.error,
      details: data?.details,
    });
  }

  if (error instanceof Error) {
    return new ApiError({
      statusCode: 0,
      message: error.message,
    });
  }

  return new ApiError({
    statusCode: 0,
    message: 'An unknown error occurred',
  });
}

/**
 * Determine if error should show toast notification
 */
export function shouldShowErrorToast(error: ApiError): boolean {
  // Don't show toast for certain errors that might be handled by the component
  if (error.isNotFound()) {
    return true;
  }

  if (error.isValidationError()) {
    return true;
  }

  if (error.isNetworkError()) {
    return true;
  }

  // Show toast for server errors
  if (error.isServerError()) {
    return true;
  }

  // Show toast for unauthorized (session expired)
  if (error.isUnauthorized()) {
    return false; // Usually handled by redirect
  }

  return true;
}

/**
 * Type guard to check if error is ApiError
 */
export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
