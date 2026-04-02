import { useRouter } from 'next/router';
import { useQuery, useMutation } from '@tanstack/react-query';
import Head from 'next/head';
import Link from 'next/link';
import { apiClient } from '@/services/api/client';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { SubscriptionForm } from '@/components/subscription/SubscriptionForm';
import { type SubscriptionFormData, type Subscription } from '@/types/subscription';

export default function EditSubscriptionPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { id } = router.query;

  // Fetch subscription
  const {
    data: subscription,
    isLoading: isQueryLoading,
    error: queryError,
  } = useQuery<Subscription>({
    queryKey: ['subscription', id],
    queryFn: async () => {
      if (!id) throw new Error('No subscription ID provided');
      return apiClient.getSubscriptionById(id as string);
    },
    enabled: isAuthenticated && !!id,
  });

  const updateSubscriptionMutation = useMutation({
    mutationFn: async (data: SubscriptionFormData) => {
      if (!id) throw new Error('No subscription ID provided');
      return apiClient.updateSubscription(id as string, data);
    },
    onSuccess: () => {
      router.push('/subscriptions');
    },
  });

  const handleSubmit = async (data: SubscriptionFormData) => {
    await updateSubscriptionMutation.mutateAsync(data);
  };

  if (!isAuthenticated || !id) {
    return null;
  }

  const displayQueryError = queryError
    ? queryError instanceof Error
      ? queryError.message
      : String(queryError)
    : null;

  const displayMutationError = updateSubscriptionMutation.error
    ? updateSubscriptionMutation.error instanceof Error
      ? updateSubscriptionMutation.error.message
      : String(updateSubscriptionMutation.error)
    : null;

  const displayError = displayQueryError || displayMutationError;

  return (
    <>
      <Head>
        <title>Edit Subscription - Personal Assistant</title>
      </Head>

      <Layout>
        <div className="max-w-3xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-6">
            <Link href="/subscriptions" className="text-blue-600 hover:text-blue-700 text-sm font-medium mb-4 block">
              ← Back to Subscriptions
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Edit Subscription</h1>
            <p className="text-gray-600 mt-1">{subscription?.name || 'Loading...'}</p>
          </div>

          {/* Error Message */}
          {displayError && (
            <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4">
              <p className="text-sm text-red-800 font-medium">{displayError}</p>
            </div>
          )}

          {/* Loading State */}
          {isQueryLoading && (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          )}

          {/* Form */}
          {subscription && (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <SubscriptionForm
                onSubmit={handleSubmit}
                isLoading={updateSubscriptionMutation.isPending}
                initialData={{
                  name: subscription.name,
                  description: subscription.description,
                  planType: subscription.planType,
                  category: subscription.category,
                  cost: subscription.cost,
                  currency: subscription.currency,
                  startDate: new Date(subscription.startDate).toISOString().split('T')[0],
                  endDate: subscription.endDate ? new Date(subscription.endDate).toISOString().split('T')[0] : '',
                  billingCycle: subscription.billingCycle,
                  website: subscription.website,
                  autoRenew: subscription.autoRenew,
                  notificationEnabled: subscription.notificationEnabled,
                  notificationDaysBefore: subscription.notificationDaysBefore,
                  notes: subscription.notes,
                }}
                submitLabel="Update Subscription"
              />
            </div>
          )}
        </div>
      </Layout>
    </>
  );
}
