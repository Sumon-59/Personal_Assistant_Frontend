import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/services/api/client';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { MarketPriceTable } from '@/components/market-price/MarketPriceTable';
import { MarketPriceChart } from '@/components/market-price/MarketPriceChart';
import { type MarketPricesResponse, type MarketPriceHistory, SUPPORTED_CURRENCIES } from '@/types/market-price';

const POLLING_INTERVAL = 30000; // 30 seconds

export default function MarketPricesPage() {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<string>('USD');
  const [pollEnabled, setPollEnabled] = useState(true);

  // Fetch market prices
  const {
    data: pricesData,
    isLoading: isPricesLoading,
    error: pricesError,
    refetch: refetchPrices,
  } = useQuery<MarketPricesResponse>({
    queryKey: ['marketPrices', selectedCurrency],
    queryFn: async () => {
      return apiClient.getMarketPrices({
        currency: selectedCurrency,
        limit: 20,
      });
    },
    enabled: isAuthenticated,
    refetchInterval: pollEnabled ? POLLING_INTERVAL : false,
  });

  // Fetch price history for selected symbol
  const {
    data: historyData,
    isLoading: isHistoryLoading,
  } = useQuery<MarketPriceHistory>({
    queryKey: ['marketPriceHistory', selectedSymbol, selectedCurrency],
    queryFn: async () => {
      if (!selectedSymbol) throw new Error('No symbol selected');
      return apiClient.getMarketPriceHistory(selectedSymbol, {
        currency: selectedCurrency,
        timeframe: '1d',
        limit: 100,
      });
    },
    enabled: isAuthenticated && !!selectedSymbol,
  });

  // Auto-select first symbol if available
  useEffect(() => {
    if (pricesData?.prices && pricesData.prices.length > 0 && !selectedSymbol) {
      setSelectedSymbol(pricesData.prices[0].symbol);
    }
  }, [pricesData?.prices, selectedSymbol]);

  // Setup polling cleanup
  useEffect(() => {
    return () => {
      // Cleanup polling on unmount
      queryClient.removeQueries({ queryKey: ['marketPrices'] });
    };
  }, [queryClient]);

  const handleManualRefresh = useCallback(() => {
    refetchPrices();
  }, [refetchPrices]);

  const handleSymbolSelect = (symbol: string) => {
    setSelectedSymbol(symbol);
  };

  const handleCurrencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCurrency(e.target.value);
    setSelectedSymbol(null); // Reset symbol when currency changes
  };

  const displayError = pricesError ? (pricesError instanceof Error ? pricesError.message : String(pricesError)) : null;

  return (
    <>
      <Head>
        <title>Market Prices - Personal Assistant</title>
      </Head>

      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Market Prices</h1>
                <p className="text-gray-600 mt-1">Live market data updated every {POLLING_INTERVAL / 1000} seconds</p>
              </div>
              <div className="flex items-center gap-3">
                <label htmlFor="currency" className="text-sm font-medium text-gray-700">
                  Currency:
                </label>
                <select
                  id="currency"
                  value={selectedCurrency}
                  onChange={handleCurrencyChange}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {SUPPORTED_CURRENCIES.map((curr) => (
                    <option key={curr} value={curr}>
                      {curr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Polling Toggle */}
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pollEnabled}
                  onChange={(e) => setPollEnabled(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Auto-refresh every {POLLING_INTERVAL / 1000}s</span>
              </label>
              <span className="text-xs text-gray-500">
                Last updated: {pricesData?.updatedAt ? new Date(pricesData.updatedAt).toLocaleTimeString() : 'Never'}
              </span>
            </div>
          </div>

          {/* Error State */}
          {displayError && (
            <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4">
              <p className="text-sm text-red-800 font-medium">
                {displayError}
              </p>
            </div>
          )}

          {/* Market Prices Table */}
          <div className="mb-8">
            <MarketPriceTable
              prices={pricesData?.prices || []}
              isLoading={isPricesLoading}
              onRefresh={handleManualRefresh}
            />
          </div>

          {/* Price Chart Section */}
          {selectedSymbol && (
            <div className="space-y-4">
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Symbol History</h2>
                <div className="flex flex-wrap gap-2 mb-6">
                  {pricesData?.prices && pricesData.prices.length > 0 ? (
                    pricesData.prices.map((price) => (
                      <button
                        key={price.symbol}
                        onClick={() => handleSymbolSelect(price.symbol)}
                        className={`px-4 py-2 rounded-lg font-medium text-sm transition ${
                          selectedSymbol === price.symbol
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {price.symbol}
                      </button>
                    ))
                  ) : (
                    <p className="text-gray-600">No symbols available</p>
                  )}
                </div>
              </div>

              {/* Chart */}
              <MarketPriceChart
                data={historyData?.prices || []}
                symbol={selectedSymbol}
                isLoading={isHistoryLoading}
                showVolume={true}
              />

              {/* Price Details */}
              {pricesData?.prices && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pricesData.prices
                    .filter((p) => p.symbol === selectedSymbol)
                    .map((price) => (
                      <div key={price.id} className="space-y-4">
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                          <h3 className="font-semibold text-gray-900 mb-4">Price Details</h3>
                          <div className="space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600">Current Price</span>
                              <span className="text-xl font-bold text-gray-900">
                                ${price.currentPrice.toFixed(4)}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600">24h Change</span>
                              <span
                                className={`text-lg font-semibold ${
                                  price.percentChange >= 0 ? 'text-green-600' : 'text-red-600'
                                }`}
                              >
                                {price.percentChange >= 0 ? '↑' : '↓'} {Math.abs(price.percentChange).toFixed(2)}%
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600">Open</span>
                              <span className="font-medium text-gray-900">${price.open.toFixed(4)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600">High</span>
                              <span className="font-medium text-green-600">${price.high.toFixed(4)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600">Low</span>
                              <span className="font-medium text-red-600">${price.low.toFixed(4)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600">Close</span>
                              <span className="font-medium text-gray-900">${price.close.toFixed(4)}</span>
                            </div>
                            <div className="pt-2 border-t border-gray-200 flex justify-between items-center">
                              <span className="text-gray-600">Volume</span>
                              <span className="font-medium text-gray-900">
                                {(price.volume / 1e6).toFixed(2)}M
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>
      </Layout>
    </>
  );
}
