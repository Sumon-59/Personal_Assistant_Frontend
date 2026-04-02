import { useState } from 'react';
import { type UsageEntry, getUsageTypeColor, getCategoryColor, formatDuration } from '@/types/usage';

interface UsageTableProps {
  entries: UsageEntry[];
  isLoading?: boolean;
  onDelete?: (id: string) => Promise<void>;
  isDeleting?: string | null;
  sortable?: boolean;
  onSort?: (field: string, order: 'asc' | 'desc') => void;
}

type SortField = 'name' | 'type' | 'duration' | 'date' | 'category';

export function UsageTable({
  entries,
  isLoading = false,
  onDelete,
  isDeleting,
  sortable = true,
}: UsageTableProps) {
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return '↕️';
    return sortOrder === 'asc' ? '↑' : '↓';
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  if (!entries || entries.length === 0) {
    return (
      <div className="w-full text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
        <p className="text-gray-600 font-medium mt-2">No usage entries found</p>
        <p className="text-sm text-gray-500">Start tracking your app and website usage</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
              {sortable ? (
                <button
                  onClick={() => handleSort('name')}
                  className="flex items-center gap-2 hover:text-gray-900 transition"
                >
                  Name {getSortIcon('name')}
                </button>
              ) : (
                'Name'
              )}
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
              {sortable ? (
                <button
                  onClick={() => handleSort('type')}
                  className="flex items-center gap-2 hover:text-gray-900 transition"
                >
                  Type {getSortIcon('type')}
                </button>
              ) : (
                'Type'
              )}
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
              Category
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
              {sortable ? (
                <button
                  onClick={() => handleSort('duration')}
                  className="flex items-center gap-2 hover:text-gray-900 transition"
                >
                  Duration {getSortIcon('duration')}
                </button>
              ) : (
                'Duration'
              )}
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
              {sortable ? (
                <button
                  onClick={() => handleSort('date')}
                  className="flex items-center gap-2 hover:text-gray-900 transition"
                >
                  Date {getSortIcon('date')}
                </button>
              ) : (
                'Date'
              )}
            </th>
            {onDelete && (
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {entries.map((entry) => (
            <tr
              key={entry.id}
              className="hover:bg-gray-50 transition"
            >
              <td className="px-6 py-4">
                <div>
                  <p className="font-medium text-gray-900">{entry.name}</p>
                  {entry.url && (
                    <p className="text-xs text-gray-500 truncate">{entry.url}</p>
                  )}
                </div>
              </td>
              <td className="px-6 py-4">
                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getUsageTypeColor(entry.type)}`}>
                  {entry.type.charAt(0).toUpperCase() + entry.type.slice(1)}
                </span>
              </td>
              <td className="px-6 py-4">
                {entry.category ? (
                  <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getCategoryColor(entry.category)}`}>
                    {entry.category}
                  </span>
                ) : (
                  <span className="text-gray-400 text-sm">—</span>
                )}
              </td>
              <td className="px-6 py-4">
                <div className="text-sm font-semibold text-gray-900">
                  {formatDuration(entry.duration)}
                </div>
                <div className="text-xs text-gray-500">
                  {entry.duration} min
                </div>
              </td>
              <td className="px-6 py-4 text-sm text-gray-600">
                {formatDate(entry.date)}
              </td>
              {onDelete && (
                <td className="px-6 py-4">
                  <button
                    onClick={() => onDelete(entry.id)}
                    disabled={isDeleting === entry.id}
                    className="text-red-600 hover:text-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm font-medium"
                  >
                    {isDeleting === entry.id ? 'Deleting...' : 'Delete'}
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {isLoading && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      )}
    </div>
  );
}
