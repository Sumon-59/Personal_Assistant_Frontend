import { useMemo } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { formatDuration } from '@/types/usage';

interface UsageChartProps {
  data: Array<{
    date?: string;
    duration?: number;
    category?: string;
    type?: string;
  }>;
  type: 'timeline' | 'topApps' | 'byCategory' | 'byType';
  title?: string;
  height?: number;
}

// Custom tooltip for better formatting
const UsageTooltip = ({ active, payload }: any) => {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload;
  const minutes = data.duration || payload[0].value;

  return (
    <div className="bg-white p-3 rounded-lg border border-gray-200 shadow-lg">
      {data.date && (
        <p className="text-sm font-medium text-gray-900">{data.date}</p>
      )}
      {data.category && (
        <p className="text-sm text-gray-600">{data.category}</p>
      )}
      <p className="text-sm font-semibold text-blue-600">
        {formatDuration(minutes || 0)}
      </p>
    </div>
  );
};

// Colors for different types
const TYPE_COLORS: Record<string, string> = {
  app: '#3b82f6',
  website: '#a855f7',
  other: '#6b7280',
};

const CATEGORY_COLORS = [
  '#3b82f6', // blue
  '#ef4444', // red
  '#f59e0b', // amber
  '#10b981', // emerald
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#f97316', // orange
  '#06b6d4', // cyan
  '#awaitKey #14b8a6', // teal
  '#eab308', // yellow
  '#6366f1', // indigo
  '#64748b', // slate
];

export function UsageChart({ data, type, title, height = 300 }: UsageChartProps) {
  // Ensure data has the required structure
  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return [];
    }
    return data.map((item) => ({
      ...item,
      label: item.date || item.category || item.type || 'Unknown',
      value: item.duration || 0,
    }));
  }, [data]);

  if (!chartData || chartData.length === 0) {
    return (
      <div
        className="w-full flex items-center justify-center bg-gray-50 rounded-lg border border-gray-200"
        style={{ height: `${height}px` }}
      >
        <div className="text-center">
          <p className="text-gray-600 font-medium">No data available</p>
          <p className="text-sm text-gray-500">Try adjusting your filters</p>
        </div>
      </div>
    );
  }

  switch (type) {
    case 'timeline': {
      // Line chart showing usage over time
      return (
        <div className="w-full">
          {title && <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>}
          <ResponsiveContainer width="100%" height={height}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="date"
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
              />
              <YAxis
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
                label={{ value: 'Minutes', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip content={<UsageTooltip />} />
              <Legend />
              <Line
                type="monotone"
                dataKey="duration"
                stroke="#3b82f6"
                dot={{ fill: '#3b82f6', r: 4 }}
                activeDot={{ r: 6 }}
                name="Daily Usage"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      );
    }

    case 'topApps': {
      // Bar chart for top apps/websites
      const topData = chartData.slice(0, 10);
      return (
        <div className="w-full">
          {title && <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>}
          <ResponsiveContainer width="100%" height={height}>
            <BarChart layout="vertical" data={topData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                type="number"
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
                label={{ value: 'Minutes', position: 'insideBottom', offset: -5 }}
              />
              <YAxis
                dataKey="label"
                type="category"
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
                width={150}
              />
              <Tooltip content={<UsageTooltip />} />
              <Bar dataKey="duration" fill="#3b82f6" name="Usage (Minutes)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      );
    }

    case 'byCategory': {
      // Pie chart showing usage by category
      return (
        <div className="w-full">
          {title && <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>}
          <ResponsiveContainer width="100%" height={height}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="duration"
                nameKey="label"
                cx="50%"
                cy="50%"
                paddingAngle={2}
                label={(props: any) => `${props.label}: ${formatDuration(props.value)}`}
              >
                {chartData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => formatDuration(value as number)}
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.5rem',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      );
    }

    case 'byType': {
      // Pie chart showing usage by type (app/website/other)
      return (
        <div className="w-full">
          {title && <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>}
          <ResponsiveContainer width="100%" height={height}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="duration"
                nameKey="label"
                cx="50%"
                cy="50%"
                paddingAngle={2}
                label={(props: any) => `${props.label}: ${formatDuration(props.value)}`}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={TYPE_COLORS[entry.type as string] || CATEGORY_COLORS[index]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => formatDuration(value as number)}
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.5rem',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      );
    }

    default:
      return null;
  }
}
