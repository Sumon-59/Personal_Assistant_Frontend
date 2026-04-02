import { useState } from 'react';
import Link from 'next/link';
import { type Expense } from '@/types/expense';

interface ExpenseTableProps {
  expenses: Expense[];
  isLoading?: boolean;
  onDelete?: (id: string) => Promise<void>;
  onSort?: (sortBy: 'date' | 'amount' | 'title', sortOrder: 'asc' | 'desc') => void;
  currentSort?: { sortBy: 'date' | 'amount' | 'title'; sortOrder: 'asc' | 'desc' };
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  isDeleting?: string | null;
}

export function ExpenseTable({
  expenses,
  isLoading = false,
  onDelete,
  onSort,
  currentSort,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  isDeleting = null,
}: ExpenseTableProps) {
  const [sortConfig, setSortConfig] = useState(currentSort || { sortBy: 'date', sortOrder: 'desc' as const });

  const handleSort = (column: 'date' | 'amount' | 'title') => {
    let newSortOrder: 'asc' | 'desc' = 'asc';
    
    if (sortConfig.sortBy === column && sortConfig.sortOrder === 'asc') {
      newSortOrder = 'desc';
    }
    
    setSortConfig({ sortBy: column, sortOrder: newSortOrder });
    onSort?.(column, newSortOrder);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const SortHeader = ({ column, label }: { column: 'date' | 'amount' | 'title'; label: string }) => {
    const isActive = sortConfig.sortBy === column;
    const icon = isActive ? (sortConfig.sortOrder === 'asc' ? '↑' : '↓') : '↕';

    return (
      <button
        onClick={() => handleSort(column)}
        className="flex items-center gap-2 font-semibold text-gray-700 hover:text-gray-900 cursor-pointer"
      >
        {label}
        <span className={`text-xs ${isActive ? 'text-blue-600' : 'text-gray-400'}`}>{icon}</span>
      </button>
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <p className="mt-4 text-gray-600 font-medium">No expenses yet</p>
        <p className="text-sm text-gray-500">Start tracking your spending by creating a new expense</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left">
                <SortHeader column="title" label="Title" />
              </th>
              <th className="px-6 py-3 text-left">
                <span className="font-semibold text-gray-700">Category</span>
              </th>
              <th className="px-6 py-3 text-left">
                <SortHeader column="amount" label="Amount" />
              </th>
              <th className="px-6 py-3 text-left">
                <SortHeader column="date" label="Date" />
              </th>
              <th className="px-6 py-3 text-left">
                <span className="font-semibold text-gray-700">Payment Method</span>
              </th>
              <th className="px-6 py-3 text-center">
                <span className="font-semibold text-gray-700">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((expense) => (
              <tr
                key={expense.id}
                className="border-b border-gray-200 hover:bg-gray-50 transition"
              >
                <td className="px-6 py-4">
                  <div>
                    <p className="font-medium text-gray-900">{expense.title}</p>
                    {expense.description && (
                      <p className="text-sm text-gray-600">{expense.description}</p>
                    )}
                    {expense.isRecurring && (
                      <p className="text-xs text-blue-600 font-medium mt-1">
                        Recurring {expense.recurringFrequency}
                      </p>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
                    {expense.category}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <p className="font-semibold text-gray-900">{formatCurrency(expense.amount)}</p>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {formatDate(expense.date)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {expense.paymentMethod || '-'}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-2">
                    <Link
                      href={`/expenses/${expense.id}/edit`}
                      className="inline-flex items-center rounded bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 transition"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => onDelete?.(expense.id)}
                      disabled={isDeleting === expense.id}
                      className="inline-flex items-center rounded bg-red-50 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-100 transition disabled:opacity-50"
                    >
                      {isDeleting === expense.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange?.(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Previous
            </button>
            <button
              onClick={() => onPageChange?.(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
