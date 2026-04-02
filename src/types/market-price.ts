// Market Price Data Types
export interface MarketPrice {
  id: string;
  symbol: string;
  currency: string;
  currentPrice: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  percentChange: number;
  timestamp: string; // ISO date string
  updatedAt: string;
}

export interface MarketPriceHistory {
  symbol: string;
  currency: string;
  prices: PricePoint[];
}

export interface PricePoint {
  timestamp: string; // ISO date string
  price: number;
  volume?: number;
}

export interface MarketPricesResponse {
  prices: MarketPrice[];
  total: number;
  updatedAt: string;
}

// Query Parameters
export interface MarketPriceQueryParams {
  symbols?: string[];
  currency?: string;
  limit?: number;
}

// Filter options
export const SUPPORTED_CURRENCIES = [
  'USD',
  'EUR',
  'GBP',
  'JPY',
  'CAD',
  'AUD',
  'CHF',
  'CNY',
];

export const COMMON_SYMBOLS = [
  'AAPL',
  'GOOGL',
  'MSFT',
  'AMZN',
  'TSLA',
  'META',
  'NVIDIA',
  'NFLX',
  'BTC',
  'ETH',
];
