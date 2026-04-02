import { useState } from 'react';
import Link from 'next/link';
import { type MarketPrice } from '@/types/market-price';

interface MarketPriceTableProps {
  prices: MarketPrice[];
  isLoading?: boolean;
  onRefresh?: () => void;
}

export function MarketPriceTable({
  prices,
  isLoading = false,
  onRefresh,
}: MarketPriceTableProps) {
  const [sortConfig, setSortConfig] = useState<{
    column: 'symbol' | 'currentPrice' | 'percentChange' | 'volume';
    order: 'asc' | 'desc';
  }>({ column: 'symbol', order: 'asc' });

  const handleSort = (column: 'symbol' | 'currentPrice' | 'percentChange' | 'volume') => {
    let order: 'asc' | 'desc' = 'asc';
    
    if (sortConfig.column === column && sortConfig.order === 'asc') {
      order = 'desc';
    }
    
    setSortConfig({ column, order });
  };

  const sortedPrices = [...prices].sort((a, b) => {
    let aVal: any = a[sortConfig.column];
    let bVal: any = b[sortConfig.column];

    if (sortConfig.order === 'asc') {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    }).format(amount);
  };

  const formatVolume = (volume: number) => {
    if (volume >= 1e9) return `${(volume / 1e9).toFixed(2)}B`;
    if (volume >= 1e6) return `${(volume / 1e6).toFixed(2)}M`;
    if (volume >= 1e3) return `${(volume / 1e3).toFixed(2)}K`;
    return volume.toString();
  };

  const SortHeader = ({ 
    column, 
    label 
  }: { 
    column: 'symbol' | 'currentPrice' | 'percentChange' | 'volume'; 
    label: string 
  }) => {
    const isActive = sortConfig.column === column;
    const icon = isActive ? (sortConfig.order === 'asc' ? '↑' : '↓') : '↕';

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

  if (prices.length === 0) {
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
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
        <p className="mt-4 text-gray-600 font-medium">No prices available</p>
        <p className="text-sm text-gray-500">Market data is currently unavailable</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Refresh Button */}
      {onRefresh && (
        <div className="flex justify-end">
          <button
            onClick={onRefresh}
            className="px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-300 rounded-lg hover:bg-blue-100 transition"
          >
            Refresh Now
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left">
                <SortHeader column="symbol" label="Symbol" />
              </th>
              <th className="px-6 py-3 text-left">
                <span className="font-semibold text-gray-700">Currency</span>
              </th>
              <th className="px-6 py-3 text-right">
                <SortHeader column="currentPrice" label="Price" />
              </th>
              <th className="px-6 py-3 text-right">
                <span className="font-semibold text-gray-700">Open / High / Low</span>
              </th>
              <th className="px-6 py-3 text-right">
                <SortHeader column="percentChange" label="Change %" />
              </th>
              <th className="px-6 py-3 text-right">
                <SortHeader column="volume" label="Volume" />
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedPrices.map((price) => (
              <tr
                key={price.id}
                className="border-b border-gray-200 hover:bg-gray-50 transition"
              >
                <td className="px-6 py-4">
                  <Link
                    href={`/market-prices/${price.symbol.toLowerCase()}`}
                    className="font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                  >
                    {price.symbol}
                  </Link>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-800">
                    {price.currency}
                  </span>
                </td>
                <td className="px-6 py-4 text-right font-semibold text-gray-900">
                  {formatCurrency(price.currentPrice)}
                </td>
                <td className="px-6 py-4 text-right text-sm text-gray-600">
                  <div>{formatCurrency(price.open)}</div>
                  <div className="text-xs">
                    <span className="text-green-600">{formatCurrency(price.high)}</span>
                    {' / '}
                    <span className="text-red-600">{formatCurrency(price.low)}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right font-semibold">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      price.percentChange >= 0
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {price.percentChange >= 0 ? '↑' : '↓'} {Math.abs(price.percentChange).toFixed(2)}%
                  </span>
                </td>
                <td className="px-6 py-4 text-right text-sm text-gray-600">
                  {formatVolume(price.volume)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
