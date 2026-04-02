import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/api/client';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { UsageChart } from '@/components/usage/UsageChart';
import {
  type UsageReportData,
  type TimePeriod,
  USAGE_CATEGORIES,
  formatDuration,
  TIME_PERIODS,
  getDateRange,
} from '@/types/usage';

interface FilterState {
  period: TimePeriod;
  dateRange: 'today' | 'week' | 'month' | 'custom';
  startDate: string;
  endDate: string;
  type: string;
  category: string;
}

export default function UsageReportPage() {
  const { isAuthenticated } = useAuth();
  const [filters, setFilters] = useState<FilterState>({
    period: 'daily',
    dateRange: 'month',
    startDate: '',
    endDate: '',
    type: 'all',
    category: '',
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

  // Fetch usage report
  const { data: report, isLoading, error } = useQuery<UsageReportData>({
    queryKey: ['usage-report-full', filters],
    queryFn: async () => {
      return apiClient.getUsageReport({
        startDate: getActiveStartDate(),
        endDate: getActiveEndDate(),
        period: filters.period,
        type: filters.type === 'all' ? undefined : filters.type,
        category: filters.category || undefined,
      });
    },
    enabled: isAuthenticated,
  });

  const handleApplyFilters = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
  };

  const displayError = error ? (error instanceof Error ? error.message : String(error)) : null;

  // Prepare chart data
  const timelineData =
    report?.dailyUsage.map((item) => ({
      date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      duration: item.duration,
    })) || [];

  const topAppsData =
    report?.topApps.map((app) => ({
      label: app.name,
      duration: app.totalDuration,
      type: app.type,
    })) || [];

  const topWebsitesData =
    report?.topWebsites.map((site) => ({
      label: site.name,
      duration: site.totalDuration,
      type: site.type,
    })) || [];

  const categoryData =
    report?.usageByCategory?.map((cat) => ({
      label: cat.category,
      duration: cat.duration,
    })) || [];

  const typeData =
    report?.usageByType?.map((type) => ({
      label: type.type.charAt(0).toUpperCase() + type.type.slice(1),
      duration: type.duration,
      type: type.type,
    })) || [];

  const totalHours = report ? Math.round((report.totalDuration / 60) * 10) / 10 : 0;
  const avgDaily = report && timelineData.length > 0 ? Math.round((report.totalDuration / timelineData.length) * 10) / 10 : 0;

  return (
    <>
      <Head>
        <title>Usage Report - Personal Assistant</title>
      </Head>

      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex flex-col gap-4 mb-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Link href="/usage" className="text-blue-600 hover:text-blue-700 text-sm font-medium mb-4 block">
                ← Back to Usage Tracking
              </Link>
              <h1 className="text-3xl font-bold text-gray-900">Usage Report</h1>
              <p className="text-gray-600 mt-1">Detailed analytics and insights</p>
            </div>
          </div>

          {/* Error State */}
          {displayError && (
            <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4">
              <p className="text-sm text-red-800 font-medium">{displayError}</p>
            </div>
          )}

          {/* Filter Form */}
          <form onSubmit={handleApplyFilters} className="mb-6 space-y-4 bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Filters</h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {/* Period */}
              <div>
                <label htmlFor="period" className="block text-sm font-medium text-gray-700">
                  Period
                </label>
                <select
                  id="period"
                  value={filters.period}
                  onChange={(e) => setFilters({ ...filters, period: e.target.value as TimePeriod })}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {TIME_PERIODS.map((period) => (
                    <option key={period.value} value={period.value}>
                      {period.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Range */}
              <div>
                <label htmlFor="dateRange" className="block text-sm font-medium text-gray-700">
                  Date Range
                </label>
                <select
                  id="dateRange"
                  value={filters.dateRange}
                  onChange={(e) => setFilters({ ...filters, dateRange: e.target.value as any })}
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
                      onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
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
                      onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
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
                  <option value="app">Apps</option>
                  <option value="website">Websites</option>
                  <option value="other">Other</option>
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
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setFilters({
                    period: 'daily',
                    dateRange: 'month',
                    startDate: '',
                    endDate: '',
                    type: 'all',
                    category: '',
                  });
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Reset Filters
              </button>
            </div>
          </form>

          {/* Summary Stats */}
          {report && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="text-gray-600 text-sm font-medium">Total Usage</div>
                <div className="text-3xl font-bold text-gray-900 mt-2">
                  {formatDuration(report.totalDuration)}
                </div>
                <p className="text-xs text-gray-500 mt-1">{totalHours} hours</p>
              </div>

              <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
                <div className="text-blue-600 text-sm font-medium">Average Daily</div>
                <div className="text-3xl font-bold text-blue-900 mt-2">
                  {formatDuration(avgDaily * 60)}
                </div>
                <p className="text-xs text-blue-600 mt-1">{avgDaily} hours/day</p>
              </div>

              <div className="bg-green-50 rounded-lg border border-green-200 p-4">
                <div className="text-green-600 text-sm font-medium">Days Tracked</div>
                <div className="text-3xl font-bold text-green-900 mt-2">
                  {timelineData.length}
                </div>
                <p className="text-xs text-green-600 mt-1">days in period</p>
              </div>

              <div className="bg-purple-50 rounded-lg border border-purple-200 p-4">
                <div className="text-purple-600 text-sm font-medium">Most Used</div>
                <div className="text-2xl font-bold text-purple-900 mt-2">
                  {report.topApps.length > 0 || report.topWebsites.length > 0
                    ? (report.topApps[0]?.name || report.topWebsites[0]?.name || '—')
                    : '—'}
                </div>
              </div>
            </div>
          )}

          {/* Charts Grid */}
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Timeline Chart */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <UsageChart
                  data={timelineData}
                  type="timeline"
                  title="Usage Timeline"
                  height={300}
                />
              </div>

              {/* Top Apps Chart */}
              {topAppsData.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <UsageChart
                    data={topAppsData}
                    type="topApps"
                    title="Top Applications"
                    height={300}
                  />
                </div>
              )}

              {/* Top Websites Chart */}
              {topWebsitesData.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <UsageChart
                    data={topWebsitesData}
                    type="topApps"
                    title="Top Websites"
                    height={300}
                  />
                </div>
              )}

              {/* Category Breakdown */}
              {categoryData.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <UsageChart
                    data={categoryData}
                    type="byCategory"
                    title="Usage by Category"
                    height={300}
                  />
                </div>
              )}

              {/* Type Breakdown */}
              {typeData.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <UsageChart
                    data={typeData}
                    type="byType"
                    title="Usage by Type"
                    height={300}
                  />
                </div>
              )}

              {/* Detailed Lists */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Apps Table */}
                {report?.topApps && report.topApps.length > 0 && (
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Applications</h3>
                    <div className="space-y-3">
                      {report.topApps.slice(0, 10).map((app, idx) => (
                        <div key={idx} className="flex items-center justify-between pb-3 border-b border-gray-100 last:border-b-0">
                          <div>
                            <p className="font-medium text-gray-900">{idx + 1}. {app.name}</p>
                            {app.category && (
                              <p className="text-sm text-gray-500">{app.category}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">
                              {formatDuration(app.totalDuration)}
                            </p>
                            <p className="text-sm text-gray-500">
                              {app.usageCount}x
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Top Websites Table */}
                {report?.topWebsites && report.topWebsites.length > 0 && (
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Websites</h3>
                    <div className="space-y-3">
                      {report.topWebsites.slice(0, 10).map((site, idx) => (
                        <div key={idx} className="flex items-center justify-between pb-3 border-b border-gray-100 last:border-b-0">
                          <div>
                            <p className="font-medium text-gray-900">{idx + 1}. {site.name}</p>
                            {site.category && (
                              <p className="text-sm text-gray-500">{site.category}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">
                              {formatDuration(site.totalDuration)}
                            </p>
                            <p className="text-sm text-gray-500">
                              {site.usageCount}x
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </Layout>
    </>
  );
}
