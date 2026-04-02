/**
 * Recipe: Using Toast Notifications with React Query Mutations
 * 
 * This is a common pattern for showing success/error messages
 */

import { useMutation } from '@tanstack/react-query';
import { useToast } from '@/lib/globals';

/**
 * Example 1: Basic mutation with toast notifications
 */
export function UseToastWithMutation() {
  const { success, error: showError } = useToast();

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      // Your API call here
      return fetch('/api/endpoint', { method: 'POST', body: JSON.stringify(data) });
    },
    onSuccess: () => {
      success('Operation completed successfully!');
      // Optional: refresh data, redirect, etc.
    },
    onError: (error: Error) => {
      showError(`Operation failed: ${error.message}`);
    },
  });

  return mutation;
}

/**
 * Example 2: Using toast in query with refetch
 */
export function UseToastWithQuery() {
  const { success, error: showError } = useToast();

  const handleRefresh = async () => {
    try {
      // Your refetch logic
      success('Data refreshed!');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to refresh');
    }
  };

  return { handleRefresh };
}

/**
 * Example 3: Converting API response to toast
 */
export function ConvertApiResponseToToast() {
  const { success, error, info } = useToast();

  const handleApiResponse = (response: any) => {
    if (response.statusCode === 200) {
      success(response.message || 'Success!');
    } else if (response.statusCode === 400) {
      error(response.message || 'Bad request');
    } else {
      info(response.message || 'Operation completed');
    }
  };

  return { handleApiResponse };
}

/**
 * Example 4: Toast with custom duration
 */
export function ToastWithCustomDuration() {
  const { success } = useToast();

  const showPersistentNotification = () => {
    success('This notification will stay until you close it', 0); // 0 = persistent
  };

  const showQuickNotification = () => {
    success('This notification will disappear in 2 seconds', 2000);
  };

  return { showPersistentNotification, showQuickNotification };
}
