import { useState, useCallback } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/services/api/client';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { ExpenseTable } from '@/components/expense/ExpenseTable';
import { type ExpenseListResponse } from '@/types/expense';

interface FilterState {
  search: string;
  category: string;
  startDate: string;
  endDate: string;
  sortBy: 'date' | 'amount' | 'title';
  sortOrder: 'asc' | 'desc';
}

export default function ExpensesPage() {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    category: '',
    startDate: '',
    endDate: '',
    sortBy: 'date',
    sortOrder: 'desc',
  });
  const {
    data: expensesData,
    isLoading,
    error,
  } = useQuery<ExpenseListResponse>({
    queryKey: ['expenses', page, filters],
    queryFn: async () => {
      return apiClient.getExpenses({
        page,
        limit: 10,
        ...filters,
      });
    },
    enabled: isAuthenticated,
  });

  // Delete expense mutation
  const deleteExpenseMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.deleteExpense(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
    },
  });

  const handleDeleteExpense = useCallback(
    async (id: string) => {
      if (confirm('Are you sure you want to delete this expense?')) {
        await deleteExpenseMutation.mutateAsync(id);
      }
    },
    [deleteExpenseMutation],
  );

  const handleSort = useCallback(
    (sortBy: 'date' | 'amount' | 'title', sortOrder: 'asc' | 'desc') => {
      setPage(1);
      setFilters((prev) => ({ ...prev, sortBy, sortOrder }));
    },
    [],
  );

  const handleApplyFilters = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    setFilters({
      search: (formData.get('search') as string) || '',
      category: (formData.get('category') as string) || '',
      startDate: (formData.get('startDate') as string) || '',
      endDate: (formData.get('endDate') as string) || '',
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
    });
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <Head>
        <title>Expenses - Personal Assistant</title>
      </Head>

      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex flex-col gap-4 mb-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Expenses</h1>
              <p className="text-gray-600 mt-1">Track and manage your spending</p>
            </div>
            <Link
              href="/expenses/create"
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 transition"
            >
              <span className="mr-2">+</span>
              New Expense
            </Link>
          </div>

          {/* Error State */}
          {error && (
            <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4">
              <p className="text-sm text-red-800 font-medium">
                {error instanceof Error ? error.message : 'Failed to load expenses'}
              </p>
            </div>
          )}

          {/* Filter Form */}
          <form onSubmit={handleApplyFilters} className="mb-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Search */}
              <div>
                <label htmlFor="search" className="block text-sm font-medium text-gray-700">
                  Search
                </label>
                <input
                  name="search"
                  id="search"
                  type="text"
                  placeholder="Search expenses..."
                  defaultValue={filters.search}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Category Filter */}
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                  Category
                </label>
                <select
                  name="category"
                  id="category"
                  defaultValue={filters.category}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">All Categories</option>
                  <option value="Food & Dining">Food & Dining</option>
                  <option value="Transportation">Transportation</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Education">Education</option>
                  <option value="Travel">Travel</option>
                  <option value="Personal Care">Personal Care</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Start Date */}
              <div>
                <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">
                  Start Date
                </label>
                <input
                  name="startDate"
                  id="startDate"
                  type="date"
                  defaultValue={filters.startDate}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* End Date */}
              <div>
                <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">
                  End Date
                </label>
                <input
                  name="endDate"
                  id="endDate"
                  type="date"
                  defaultValue={filters.endDate}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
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
                  setFilters({
                    search: '',
                    category: '',
                    startDate: '',
                    endDate: '',
                    sortBy: 'date',
                    sortOrder: 'desc',
                  });
                  setPage(1);
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Clear Filters
              </button>
            </div>
          </form>

          {/* Expenses Table */}
          <ExpenseTable
            expenses={expensesData?.expenses || []}
            isLoading={isLoading}
            onDelete={handleDeleteExpense}
            onSort={handleSort}
            currentSort={{
              sortBy: filters.sortBy,
              sortOrder: filters.sortOrder,
            }}
            currentPage={page}
            totalPages={expensesData?.totalPages || 1}
            onPageChange={handlePageChange}
            isDeleting={
              deleteExpenseMutation.isPending
                ? (deleteExpenseMutation.variables as string)
                : null
            }
          />
        </div>
      </Layout>
    </>
  );
}
