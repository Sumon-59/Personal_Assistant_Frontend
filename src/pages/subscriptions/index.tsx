import { useState, useCallback } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/services/api/client';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { SubscriptionCard } from '@/components/subscription/SubscriptionCard';
import { SubscriptionTable } from '@/components/subscription/SubscriptionTable';
import { type SubscriptionListResponse } from '@/types/subscription';

interface FilterState {
  search: string;
  status: string;
  view: 'cards' | 'table';
}

export default function SubscriptionsPage() {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    status: 'all',
    view: 'cards',
  });

  // Fetch subscriptions
  const {
    data: subscriptionsData,
    isLoading,
    error,
  } = useQuery<SubscriptionListResponse>({
    queryKey: ['subscriptions', page, filters],
    queryFn: async () => {
      return apiClient.getSubscriptions({
        page,
        limit: 10,
        search: filters.search || undefined,
        status: filters.status === 'all' ? undefined : filters.status,
      });
    },
    enabled: isAuthenticated,
  });

  // Delete subscription mutation
  const deleteSubscriptionMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.deleteSubscription(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
    },
  });

  const handleDeleteSubscription = useCallback(
    async (id: string) => {
      if (confirm('Are you sure you want to delete this subscription?')) {
        await deleteSubscriptionMutation.mutateAsync(id);
      }
    },
    [deleteSubscriptionMutation],
  );

  const handleApplyFilters = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPage(1);
  };

  const displayError = error ? (error instanceof Error ? error.message : String(error)) : null;
  const subscriptions = subscriptionsData?.subscriptions || [];

  return (
    <>
      <Head>
        <title>Subscriptions - Personal Assistant</title>
      </Head>

      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex flex-col gap-4 mb-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Subscriptions</h1>
              <p className="text-gray-600 mt-1">Manage and track your subscriptions</p>
            </div>
            <Link
              href="/subscriptions/create"
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 transition"
            >
              <span className="mr-2">+</span>
              New Subscription
            </Link>
          </div>

          {/* Stats */}
          {subscriptionsData?.stats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="text-gray-600 text-sm font-medium">Total Subscriptions</div>
                <div className="text-3xl font-bold text-gray-900 mt-2">{subscriptionsData.stats.total}</div>
              </div>
              <div className="bg-green-50 rounded-lg border border-green-200 p-4">
                <div className="text-green-600 text-sm font-medium">Active</div>
                <div className="text-3xl font-bold text-green-900 mt-2">{subscriptionsData.stats.active}</div>
              </div>
              <div className="bg-red-50 rounded-lg border border-red-200 p-4">
                <div className="text-red-600 text-sm font-medium">Expired</div>
                <div className="text-3xl font-bold text-red-900 mt-2">{subscriptionsData.stats.expired}</div>
              </div>
              <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
                <div className="text-blue-600 text-sm font-medium">Monthly Spend</div>
                <div className="text-2xl font-bold text-blue-900 mt-2">
                  ${subscriptionsData.stats.monthlySpend.toFixed(2)}
                </div>
              </div>
            </div>
          )}

          {/* Error State */}
          {displayError && (
            <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4">
              <p className="text-sm text-red-800 font-medium">{displayError}</p>
            </div>
          )}

          {/* Filter Form */}
          <form onSubmit={handleApplyFilters} className="mb-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {/* Search */}
              <div>
                <label htmlFor="search" className="block text-sm font-medium text-gray-700">
                  Search
                </label>
                <input
                  id="search"
                  type="text"
                  placeholder="Search subscriptions..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Status Filter */}
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                  Status
                </label>
                <select
                  id="status"
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="expired">Expired</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="pending">Pending</option>
                </select>
              </div>

              {/* View Toggle */}
              <div>
                <label htmlFor="view" className="block text-sm font-medium text-gray-700">
                  View
                </label>
                <select
                  id="view"
                  value={filters.view}
                  onChange={(e) => setFilters({ ...filters, view: e.target.value as 'cards' | 'table' })}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="cards">Cards</option>
                  <option value="table">Table</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
              >
                Apply Filters
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilters({ search: '', status: 'all', view: 'cards' });
                  setPage(1);
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Clear Filters
              </button>
            </div>
          </form>

          {/* Subscriptions View */}
          {filters.view === 'cards' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoading ? (
                <div className="flex justify-center items-center py-12 md:col-span-2 lg:col-span-3">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
              ) : subscriptions.length === 0 ? (
                <div className="md:col-span-2 lg:col-span-3 text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-gray-600 font-medium">No subscriptions found</p>
                  <p className="text-sm text-gray-500">Create your first subscription to get started</p>
                </div>
              ) : (
                subscriptions.map((subscription) => (
                  <SubscriptionCard
                    key={subscription.id}
                    subscription={subscription}
                    onDelete={handleDeleteSubscription}
                    isDeleting={deleteSubscriptionMutation.isPending && deleteSubscriptionMutation.variables === subscription.id}
                  />
                ))
              )}
            </div>
          ) : (
            <SubscriptionTable
              subscriptions={subscriptions}
              isLoading={isLoading}
              onDelete={handleDeleteSubscription}
              isDeleting={
                deleteSubscriptionMutation.isPending
                  ? (deleteSubscriptionMutation.variables as string)
                  : null
              }
            />
          )}

          {/* Pagination */}
          {subscriptionsData && subscriptionsData.totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <p className="text-sm text-gray-600">
                Page {page} of {subscriptionsData.totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page === subscriptionsData.totalPages}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </Layout>
    </>
  );
}
