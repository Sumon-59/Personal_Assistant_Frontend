import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/services/api/client';
import Layout from '@/components/Layout';
import { ExpenseForm, type ExpenseFormData } from '@/components/expense/ExpenseForm';

export default function CreateExpensePage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const createExpenseMutation = useMutation({
    mutationFn: async (data: ExpenseFormData) => {
      return apiClient.createExpense({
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
      setError(error instanceof Error ? error.message : 'Failed to create expense');
    },
  });

  const handleSubmit = async (data: ExpenseFormData) => {
    setError(null);
    await createExpenseMutation.mutateAsync(data);
  };

  return (
    <>
      <Head>
        <title>Create Expense - Personal Assistant</title>
      </Head>

      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Create New Expense</h1>
            <p className="text-gray-600 mt-1">Add a new expense to track your spending</p>
          </div>

          {/* Error State */}
          {error && (
            <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4">
              <p className="text-sm text-red-800 font-medium">{error}</p>
            </div>
          )}

          {/* Form */}
          <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
            <ExpenseForm
              onSubmit={handleSubmit}
              isLoading={createExpenseMutation.isPending}
              submitLabel="Create Expense"
            />
          </div>
        </div>
      </Layout>
    </>
  );
}
