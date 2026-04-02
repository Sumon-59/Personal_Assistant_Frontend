import { useRouter } from 'next/router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import Head from 'next/head';
import Link from 'next/link';
import { apiClient } from '@/services/api/client';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';

import {
  usageFormSchema,
  USAGE_TYPES,
  USAGE_CATEGORIES,
  type UsageFormData,
} from '@/types/usage';

export default function CreateUsagePage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<any>({
    resolver: zodResolver(usageFormSchema as any),
    defaultValues: {
      type: 'app',
      date: new Date().toISOString().split('T')[0],
    },
  });

  const usageType = watch('type');

  const createUsageMutation = useMutation({
    mutationFn: async (data: UsageFormData) => {
      return apiClient.createUsageEntry(data);
    },
    onSuccess: () => {
      router.push('/usage');
    },
  });

  const handleFormSubmit = async (data: UsageFormData) => {
    await createUsageMutation.mutateAsync(data);
  };

  if (!isAuthenticated) {
    return null;
  }

  const displayError =
    createUsageMutation.error && createUsageMutation.error instanceof Error
      ? createUsageMutation.error.message
      : createUsageMutation.error
      ? String(createUsageMutation.error)
      : null;

  return (
    <>
      <Head>
        <title>Log Usage - Personal Assistant</title>
      </Head>

      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-6">
            <Link href="/usage" className="text-blue-600 hover:text-blue-700 text-sm font-medium mb-4 block">
              ← Back to Usage Tracking
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Log Usage Entry</h1>
            <p className="text-gray-600 mt-1">Manually record app or website usage</p>
          </div>

          {/* Error Message */}
          {displayError && (
            <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4">
              <p className="text-sm text-red-800 font-medium">{displayError}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6 bg-white border border-gray-200 rounded-lg p-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {/* Name Field */}
              <div className="sm:col-span-2">
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  App / Website Name *
                </label>
                <input
                  {...register('name')}
                  id="name"
                  type="text"
                  placeholder="e.g., Chrome, VS Code, Slack"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{String(errors.name?.message)}</p>
                )}
              </div>

              {/* Type Field */}
              <div>
                <label htmlFor="type" className="block text-sm font-medium text-gray-700">
                  Type *
                </label>
                <select
                  {...register('type')}
                  id="type"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {USAGE_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
                {errors.type && (
                  <p className="mt-1 text-sm text-red-600">{String(errors.type?.message)}</p>
                )}
              </div>

              {/* URL Field (for websites) */}
              {usageType === 'website' && (
                <div className="sm:col-span-2">
                  <label htmlFor="url" className="block text-sm font-medium text-gray-700">
                    Website URL
                  </label>
                  <input
                    {...register('url')}
                    id="url"
                    type="url"
                    placeholder="https://example.com"
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  {errors.url && (
                    <p className="mt-1 text-sm text-red-600">{String(errors.url?.message)}</p>
                  )}
                </div>
              )}

              {/* Duration Field */}
              <div>
                <label htmlFor="duration" className="block text-sm font-medium text-gray-700">
                  Duration (minutes) *
                </label>
                <input
                  {...register('duration')}
                  id="duration"
                  type="number"
                  min="1"
                  max="1440"
                  placeholder="30"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                {errors.duration && (
                  <p className="mt-1 text-sm text-red-600">{String(errors.duration?.message)}</p>
                )}
              </div>

              {/* Date Field */}
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-700">
                  Date *
                </label>
                <input
                  {...register('date')}
                  id="date"
                  type="date"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                {errors.date && (
                  <p className="mt-1 text-sm text-red-600">{String(errors.date?.message)}</p>
                )}
              </div>

              {/* Category Field */}
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                  Category
                </label>
                <select
                  {...register('category')}
                  id="category"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">Select a category</option>
                  {USAGE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-sm text-red-600">{String(errors.category?.message)}</p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-3 pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={createUsageMutation.isPending}
                className="flex-1 px-6 py-3 text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium"
              >
                {createUsageMutation.isPending ? 'Logging...' : 'Log Usage Entry'}
              </button>
              <Link
                href="/usage"
                className="flex items-center justify-center px-6 py-3 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </Layout>
    </>
  );
}
