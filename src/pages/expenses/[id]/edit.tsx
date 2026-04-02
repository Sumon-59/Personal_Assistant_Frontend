import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient } from '@/services/api/client';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { ExpenseForm, type ExpenseFormData } from '@/components/expense/ExpenseForm';

export default function EditExpensePage() {
  const router = useRouter();
  const { id } = router.query;
  const { isAuthenticated } = useAuth();
  const [error, setError] = useState<string | null>(null);

  // Fetch expense data
  const {
    data: expense,
    isLoading: isLoadingExpense,
    error: fetchError,
  } = useQuery({
    queryKey: ['expense', id],
    queryFn: async () => {
      if (!id || typeof id !== 'string') return null;
      return apiClient.getExpenseById(id);
    },
    enabled: isAuthenticated && !!id,
  });

  // Update expense mutation
  const updateExpenseMutation = useMutation({
    mutationFn: async (data: ExpenseFormData) => {
      if (!id || typeof id !== 'string') throw new Error('Invalid expense ID');
      
      return apiClient.updateExpense(id, {
        title: data.title,
        description: data.description || undefined,
        amount: data.amount,
        category: data.category,
        date: new Date(data.date).toISOString(),
        paymentMethod: data.paymentMethod || undefined,
        isRecurring: data.isRecurring,
        recurringFrequency: data.isRecurring ? data.recurringFrequency : undefined,
      });
    },
    onSuccess: () => {
      router.push('/expenses');
    },
    onError: (error) => {
      setError(error instanceof Error ? error.message : 'Failed to update expense');
    },
  });

  const handleSubmit = async (data: ExpenseFormData) => {
    setError(null);
    await updateExpenseMutation.mutateAsync(data);
  };

  const displayError = error || (fetchError instanceof Error ? fetchError.message : null);

  return (
    <>
      <Head>
        <title>Edit Expense - Personal Assistant</title>
      </Head>

      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Edit Expense</h1>
            <p className="text-gray-600 mt-1">Update your expense details</p>
          </div>

          {/* Error State */}
          {displayError && (
            <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4">
              <p className="text-sm text-red-800 font-medium">{displayError}</p>
            </div>
          )}

          {/* Loading State */}
          {isLoadingExpense && (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          )}

          {/* Form */}
          {!isLoadingExpense && expense && (
            <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
              <ExpenseForm
                onSubmit={handleSubmit}
                isLoading={updateExpenseMutation.isPending}
                initialData={expense}
                submitLabel="Update Expense"
              />
            </div>
          )}

          {/* Not found state */}
          {!isLoadingExpense && !expense && !displayError && (
            <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-gray-600 font-medium">Expense not found</p>
            </div>
          )}
        </div>
      </Layout>
    </>
  );
}
