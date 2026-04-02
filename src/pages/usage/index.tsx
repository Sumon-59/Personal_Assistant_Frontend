import { useState, useCallback } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/services/api/client';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { UsageTable } from '@/components/usage/UsageTable';
import { UsageChart } from '@/components/usage/UsageChart';
import {
  type UsageListResponse,
  USAGE_TYPES,
  USAGE_CATEGORIES,
  formatDuration,
  getDateRange,
} from '@/types/usage';

interface FilterState {
  search: string;
  type: string;
  category: string;
  dateRange: 'today' | 'week' | 'month' | 'custom';
  startDate: string;
  endDate: string;
  chartType: 'timeline' | 'topApps';
}

export default function UsagePage() {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    type: 'all',
    category: '',
    dateRange: 'week',
    startDate: '',
    endDate: '',
    chartType: 'timeline',
  });

  // Get date range
  const getActiveStartDate = () => {
    if (filters.dateRange === 'custom') return filters.startDate;
    const range = getDateRange(filters.dateRange === 'today' ? 0 : filters.dateRange === 'week' ? 7 : 30);
    return range.startDate;
  };

  const getActiveEndDate = () => {
    if (filters.dateRange === 'custom') return filters.endDate;
    const range = getDateRange(filters.dateRange === 'today' ? 0 : filters.dateRange === 'week' ? 7 : 30);
    return range.endDate;
  };

  // Fetch usage analytics data
  const {
    data: usageReport,
    isLoading: reportLoading,
  } = useQuery({
    queryKey: ['usage-report', filters],
    queryFn: async () => {
      return apiClient.getUsageReport({
        startDate: getActiveStartDate(),
        endDate: getActiveEndDate(),
        period: 'daily',
        type: filters.type === 'all' ? undefined : filters.type,
        category: filters.category || undefined,
      });
    },
    enabled: isAuthenticated,
  });

  // Fetch usage entries (paginated)
  const {
    data: usageData,
    isLoading,
    error,
  } = useQuery<UsageListResponse>({
    queryKey: ['usage-entries', page, filters],
    queryFn: async () => {
      return apiClient.getUsageEntries({
        page,
        limit: 20,
        startDate: getActiveStartDate(),
        endDate: getActiveEndDate(),
        type: filters.type === 'all' ? undefined : filters.type,
        category: filters.category || undefined,
      });
    },
    enabled: isAuthenticated,
  });

  // Delete usage entry mutation
  const deleteUsageMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.deleteUsageEntry(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usage-entries'] });
      queryClient.invalidateQueries({ queryKey: ['usage-report'] });
    },
  });

  const handleDelete = useCallback(
    async (id: string) => {
      if (confirm('Are you sure you want to delete this usage entry?')) {
        await deleteUsageMutation.mutateAsync(id);
      }
    },
    [deleteUsageMutation],
  );

  const handleApplyFilters = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPage(1);
  };

  const displayError = error ? (error instanceof Error ? error.message : String(error)) : null;
  const entries = usageData?.entries || [];
  const topApps = usageReport?.topApps || [];
  const topWebsites = usageReport?.topWebsites || [];
  const dailyUsage = usageReport?.dailyUsage || [];

  // Prepare chart data
  const chartData =
    filters.chartType === 'timeline'
      ? dailyUsage.map((item: any) => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          duration: item.duration,
        }))
      : [...topApps, ...topWebsites].map((item: any) => ({
          label: item.name,
          duration: item.totalDuration,
          type: item.type,
        }));

  return (
    <>
      <Head>
        <title>Usage Tracking - Personal Assistant</title>
      </Head>

      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex flex-col gap-4 mb-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Usage Tracking</h1>
              <p className="text-gray-600 mt-1">Monitor your app and website usage analytics</p>
            </div>
            <Link
              href="/usage/create"
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 transition"
            >
              <span className="mr-2">+</span>
              Log Usage
            </Link>
          </div>

          {/* Stats */}
          {usageReport && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="text-gray-600 text-sm font-medium">Total Usage</div>
                <div className="text-3xl font-bold text-gray-900 mt-2">
                  {formatDuration(usageReport.totalDuration)}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {((usageReport.totalDuration / 60) * 10).toFixed(1)} hours
                </p>
              </div>
              <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
                <div className="text-blue-600 text-sm font-medium">Top App</div>
                <div className="text-2xl font-bold text-blue-900 mt-2">
                  {topApps.length > 0 ? topApps[0].name : '—'}
                </div>
                {topApps.length > 0 && (
                  <p className="text-xs text-blue-600 mt-1">
                    {formatDuration(topApps[0].totalDuration)}
                  </p>
                )}
              </div>
              <div className="bg-purple-50 rounded-lg border border-purple-200 p-4">
                <div className="text-purple-600 text-sm font-medium">Top Website</div>
                <div className="text-2xl font-bold text-purple-900 mt-2">
                  {topWebsites.length > 0 ? topWebsites[0].name : '—'}
                </div>
                {topWebsites.length > 0 && (
                  <p className="text-xs text-purple-600 mt-1">
                    {formatDuration(topWebsites[0].totalDuration)}
                  </p>
                )}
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
          <form onSubmit={handleApplyFilters} className="mb-6 space-y-4 bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Filters</h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {/* Date Range */}
              <div>
                <label htmlFor="dateRange" className="block text-sm font-medium text-gray-700">
                  Date Range
                </label>
                <select
                  id="dateRange"
                  value={filters.dateRange}
                  onChange={(e) =>
                    setFilters({ ...filters, dateRange: e.target.value as any })
                  }
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="today">Today</option>
                  <option value="week">Last 7 Days</option>
                  <option value="month">Last 30 Days</option>
                  <option value="custom">Custom</option>
                </select>
              </div>

              {/* Custom Date Range */}
              {filters.dateRange === 'custom' && (
                <>
                  <div>
                    <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">
                      Start Date
                    </label>
                    <input
                      id="startDate"
                      type="date"
                      value={filters.startDate}
                      onChange={(e) =>
                        setFilters({ ...filters, startDate: e.target.value })
                      }
                      className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">
                      End Date
                    </label>
                    <input
                      id="endDate"
                      type="date"
                      value={filters.endDate}
                      onChange={(e) =>
                        setFilters({ ...filters, endDate: e.target.value })
                      }
                      className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </>
              )}

              {/* Type Filter */}
              <div>
                <label htmlFor="type" className="block text-sm font-medium text-gray-700">
                  Type
                </label>
                <select
                  id="type"
                  value={filters.type}
                  onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="all">All Types</option>
                  {USAGE_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category Filter */}
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                  Category
                </label>
                <select
                  id="category"
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">All Categories</option>
                  {USAGE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Chart Type */}
              <div>
                <label htmlFor="chartType" className="block text-sm font-medium text-gray-700">
                  Chart
                </label>
                <select
                  id="chartType"
                  value={filters.chartType}
                  onChange={(e) => setFilters({ ...filters, chartType: e.target.value as any })}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="timeline">Timeline</option>
                  <option value="topApps">Top Apps & Websites</option>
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
                  setFilters({
                    search: '',
                    type: 'all',
                    category: '',
                    dateRange: 'week',
                    startDate: '',
                    endDate: '',
                    chartType: 'timeline',
                  });
                  setPage(1);
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Clear Filters
              </button>
              <Link
                href="/usage/report"
                className="ml-auto px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition"
              >
                View Full Report
              </Link>
            </div>
          </form>

          {/* Chart */}
          <div className="mb-8 bg-white border border-gray-200 rounded-lg p-6">
            {reportLoading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <UsageChart
                data={chartData}
                type={filters.chartType}
                title={filters.chartType === 'timeline' ? 'Daily Usage' : 'Top Apps & Websites'}
                height={300}
              />
            )}
          </div>

          {/* Usage Entries Table */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 overflow-hidden">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Usage Entries</h2>
            <UsageTable
              entries={entries}
              isLoading={isLoading}
              onDelete={handleDelete}
              isDeleting={
                deleteUsageMutation.isPending ? (deleteUsageMutation.variables as string) : null
              }
            />
          </div>

          {/* Pagination */}
          {usageData && usageData.totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <p className="text-sm text-gray-600">
                Page {page} of {usageData.totalPages}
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
                  disabled={page === usageData.totalPages}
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
