import { useState, useEffect, useCallback } from 'react';
import { APIService } from '@/services/api';

interface CurrencyData {
  pair: string;
  rate: string;
  change: number;
  trend: "up" | "down";
}

interface UseCurrencyDataReturn {
  data: CurrencyData[];
  loading: boolean;
  error: string | null;
  lastUpdate: string;
  source: string;
  refresh: () => Promise<void>;
  apiUsage: {
    exchangerate: { used: number; limit: number; percentage: string };
    fixer: { used: number; limit: number; percentage: string };
  };
}

/**
 * Custom hook for live currency data
 * Features:
 * - Auto-refresh every 5 minutes
 * - Manual refresh capability  
 * - Intelligent API failover
 * - Loading states
 * - Error handling
 * - API usage tracking
 */
export const useCurrencyData = (baseCurrency = 'USD'): UseCurrencyDataReturn => {
  const [data, setData] = useState<CurrencyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState('');
  const [source, setSource] = useState('');
  const [apiUsage, setApiUsage] = useState({
    exchangerate: { used: 0, limit: 1500, percentage: '0.0' },
    fixer: { used: 0, limit: 100, percentage: '0.0' }
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await APIService.getLiveCurrencyRates(baseCurrency);
      
      if (result.success) {
        setData(result.rates);
        setLastUpdate(new Date().toLocaleTimeString());
        setSource(result.source);
        
        // Update API usage stats
        setApiUsage(APIService.getAPIUsage());
      } else {
        throw new Error('Failed to fetch currency data');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      console.error('Currency data fetch error:', err);
      
      // On error, try to use cached data or fallback to static
      const fallbackResult = await APIService.getLiveCurrencyRates(baseCurrency);
      if (fallbackResult.success) {
        setData(fallbackResult.rates);
        setSource(fallbackResult.source + ' (Error Recovery)');
      }
    } finally {
      setLoading(false);
    }
  }, [baseCurrency]);

  // Manual refresh function
  const refresh = useCallback(async () => {
    await fetchData();
  }, [fetchData]);

  // Initial load
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto-refresh every 5 minutes (real-time feel, API-friendly)
  useEffect(() => {
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    lastUpdate,
    source,
    refresh,
    apiUsage
  };
};

/**
 * Hook for historical currency data
 */
export const useHistoricalCurrencyData = (pair: string, days = 30) => {
  const [data, setData] = useState<Array<{date: string, rate: string, change: number}>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistorical = async () => {
      setLoading(true);
      try {
        const historical = await APIService.getHistoricalRates(pair, days);
        setData(historical);
      } catch (error) {
        console.error('Historical data error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistorical();
  }, [pair, days]);

  return { data, loading };
};