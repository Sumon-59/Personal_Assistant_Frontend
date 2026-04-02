import { useCallback } from 'react';
import { useToast } from '@/store/toast.store';
import { parseApiError, shouldShowErrorToast } from '@/services/api/error';

/**
 * Hook for handling API errors with toast notifications
 *
 * @example
 * export function MyComponent() {
 *   const { handleError } = useApiError();
 *
 *   const loadData = async () => {
 *     try {
 *       const data = await someApiCall();
 *     } catch (error) {
 *       handleError(error);
 *     }
 *   };
 * }
 */
export function useApiError() {
  const { error: showError } = useToast();

  const handleError = useCallback(
    (error: unknown, options?: { showDefault?: boolean; onError?: (message: string) => void }) => {
      const apiError = parseApiError(error);
      const message = apiError.getUserFriendlyMessage();

      // Show toast notification if not a network error
      if (shouldShowErrorToast(apiError)) {
        showError(message);
      }

      // Call custom error handler if provided
      if (options?.onError) {
        options.onError(message);
      }

      return apiError;
    },
    [showError]
  );

  return { handleError };
}

/**
 * Hook for handling API success responses
 */
export function useApiSuccess() {
  const { success, info } = useToast();

  const handleSuccess = useCallback(
    (message?: string) => {
      if (message) {
        success(message);
      }
    },
    [success]
  );

  const handleInfo = useCallback(
    (message: string) => {
      info(message);
    },
    [info]
  );

  return { handleSuccess, handleInfo };
}

/**
 * Combined hook for handling API requests with automatic toast notifications
 *
 * @example
 * export function MyComponent() {
 *   const { handleError, handleSuccess } = useHandleApi();
 *
 *   const handleSubmit = async (data) => {
 *     try {
 *       await someApiCall(data);
 *       handleSuccess('Data saved successfully!');
 *     } catch (error) {
 *       handleError(error);
 *     }
 *   };
 * }
 */
export function useHandleApi() {
  const { handleError } = useApiError();
  const { handleSuccess, handleInfo } = useApiSuccess();

  return {
    handleError,
    handleSuccess,
    handleInfo,
  };
}
