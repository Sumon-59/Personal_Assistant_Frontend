import { AUTH_ERRORS, HTTP_STATUS } from '@/utils/constants';
import { AxiosError } from 'axios';

interface ApiErrorResponse {
  statusCode: number;
  message: string;
  error?: string;
}

export class AuthError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode?: number
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

export function parseAxiosError(error: unknown): { message: string; code: string; statusCode?: number } {
  if (error instanceof AxiosError) {
    const response = error.response?.data as ApiErrorResponse | undefined;
    const statusCode = error.response?.status;

    // Handle specific error codes
    if (statusCode === HTTP_STATUS.UNAUTHORIZED) {
      return {
        message: AUTH_ERRORS.EXPIRED_SESSION,
        code: 'UNAUTHORIZED',
        statusCode,
      };
    }

    if (statusCode === HTTP_STATUS.BAD_REQUEST) {
      return {
        message: response?.message || 'Invalid input. Please check your data.',
        code: 'BAD_REQUEST',
        statusCode,
      };
    }

    if (!error.response) {
      return {
        message: AUTH_ERRORS.NETWORK_ERROR,
        code: 'NETWORK_ERROR',
      };
    }

    return {
      message: response?.message || error.message || 'An error occurred',
      code: response?.error || 'UNKNOWN_ERROR',
      statusCode,
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      code: 'ERROR',
    };
  }

  return {
    message: 'An unknown error occurred',
    code: 'UNKNOWN_ERROR',
  };
}

export function getErrorMessage(error: unknown): string {
  const { message } = parseAxiosError(error);
  return message;
}

export function isAuthError(error: unknown): boolean {
  const { statusCode } = parseAxiosError(error);
  return statusCode === HTTP_STATUS.UNAUTHORIZED;
}

export function isNetworkError(error: unknown): boolean {
  const { code } = parseAxiosError(error);
  return code === 'NETWORK_ERROR';
}

export function isValidationError(error: unknown): boolean {
  const { statusCode } = parseAxiosError(error);
  return statusCode === HTTP_STATUS.BAD_REQUEST;
}
