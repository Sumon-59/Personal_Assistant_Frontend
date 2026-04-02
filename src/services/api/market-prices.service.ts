import axios from 'axios';
import { apiClient } from './client';
import {
  marketPriceSchema,
  marketPriceHistorySchema,
  type MarketPrice,
  type MarketPriceHistory,
} from './validation';
import { parseApiError } from './error';

export interface GetMarketPricesParams {
  symbols?: string[];
  currency?: string;
  limit?: number;
}

export interface GetMarketPriceHistoryParams {
  currency?: string;
  timeframe?: string;
  limit?: number;
}

/**
 * Market Prices Service - handles all market price related API calls
 */
export const marketPricesService = {
  /**
   * Get current market prices for symbols
   */
  async getPrices(params?: GetMarketPricesParams): Promise<MarketPrice[]> {
    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await axios.get<MarketPrice[]>(`${baseURL}/market-prices`, { params });
      return response.data.map((price) => marketPriceSchema.parse(price));
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Get single price by symbol
   */
  async getPrice(symbol: string, currency?: string): Promise<MarketPrice> {
    try {
      const response = await apiClient.get<MarketPrice>(`/market-prices/${symbol}?currency=${currency || ''}`);
      return marketPriceSchema.parse(response);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Get historical price data for a symbol
   */
  async getHistory(
    symbol: string,
    params?: GetMarketPriceHistoryParams
  ): Promise<MarketPriceHistory> {
    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await axios.get<MarketPriceHistory>(
        `${baseURL}/market-prices/${symbol}/history`,
        { params }
      );
      return marketPriceHistorySchema.parse(response.data);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Get list of supported symbols
   */
  async getSymbols(): Promise<string[]> {
    try {
      const response = await apiClient.get<string[]>('/market-prices/symbols');
      return response;
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Search for symbols by name or code
   */
  async searchSymbols(query: string): Promise<Array<{ symbol: string; name: string }>> {
    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await axios.get<Array<{ symbol: string; name: string }>>(
        `${baseURL}/market-prices/search`,
        { params: { q: query } }
      );
      return response.data;
    } catch (error) {
      throw parseApiError(error);
    }
  },
};
