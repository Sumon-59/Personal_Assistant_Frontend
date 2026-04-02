import { useRouter } from 'next/router';
import { useMutation } from '@tanstack/react-query';
import Head from 'next/head';
import Link from 'next/link';
import { apiClient } from '@/services/api/client';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { SubscriptionForm } from '@/components/subscription/SubscriptionForm';
import { type SubscriptionFormData } from '@/types/subscription';

export default function CreateSubscriptionPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const createSubscriptionMutation = useMutation({
    mutationFn: async (data: SubscriptionFormData) => {
      return apiClient.createSubscription(data);
    },
    onSuccess: () => {
      router.push('/subscriptions');
    },
  });

  const handleSubmit = async (data: SubscriptionFormData) => {
    await createSubscriptionMutation.mutateAsync(data);
  };

  if (!isAuthenticated) {
    return null;
  }

  const displayError =
    createSubscriptionMutation.error && createSubscriptionMutation.error instanceof Error
      ? createSubscriptionMutation.error.message
      : createSubscriptionMutation.error
      ? String(createSubscriptionMutation.error)
      : null;

  return (
    <>
      <Head>
        <title>Create Subscription - Personal Assistant</title>
      </Head>

      <Layout>
        <div className="max-w-3xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-6">
            <Link href="/subscriptions" className="text-blue-600 hover:text-blue-700 text-sm font-medium mb-4 block">
              ← Back to Subscriptions
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Create Subscription</h1>
            <p className="text-gray-600 mt-1">Add a new subscription to track</p>
          </div>

          {/* Error Message */}
          {displayError && (
            <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4">
              <p className="text-sm text-red-800 font-medium">{displayError}</p>
            </div>
          )}

          {/* Form */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <SubscriptionForm
              onSubmit={handleSubmit}
              isLoading={createSubscriptionMutation.isPending}
              submitLabel="Create Subscription"
            />
          </div>
        </div>
      </Layout>
    </>
  );
}
