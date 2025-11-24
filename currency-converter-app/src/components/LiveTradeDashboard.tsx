import React, { useState, useEffect } from 'react';
import { RealTimeMarketAPI, type MarketData, type EconomicIndicator, type TradeDevelopment } from '../services/marketDataApi';

const LiveTradeDashboard: React.FC = () => {
  const [marketData, setMarketData] = useState<MarketData[]>([]);
  const [globalMarkets, setGlobalMarkets] = useState<MarketData[]>([]);
  const [indicators, setIndicators] = useState<EconomicIndicator[]>([]);
  const [developments, setDevelopments] = useState<TradeDevelopment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [isLive, setIsLive] = useState<boolean>(false);

  useEffect(() => {
    loadInitialData();
    
    // Set up real-time updates
    const unsubscribe = RealTimeMarketAPI.subscribeToRealTimeUpdates((data) => {
      setMarketData(data.marketData);
      setIndicators(data.indicators);
      setDevelopments(data.developments);
      setLastUpdate(data.timestamp);
      setIsLive(true);
    });

    return unsubscribe;
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [indianMarkets, globalData, economicData, tradeData] = await Promise.all([
        RealTimeMarketAPI.getIndianMarketData(),
        RealTimeMarketAPI.getGlobalMarketData(),
        RealTimeMarketAPI.getEconomicIndicators(),
        RealTimeMarketAPI.getLiveTradeDevelopments()
      ]);

      setMarketData(indianMarkets);
      setGlobalMarkets(globalData);
      setIndicators(economicData);
      setDevelopments(tradeData);
      setLastUpdate(new Date().toISOString());
    } catch (error) {
      console.error('Failed to load market data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'positive': return 'border-emerald-500 bg-emerald-50';
      case 'negative': return 'border-red-500 bg-red-50';
      default: return 'border-amber-500 bg-amber-50';
    }
  };

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case 'positive': return '✅';
      case 'negative': return '🚨';
      default: return '⚠️';
    }
  };

  const formatPercent = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-4 text-gray-600">Loading real-time market data...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header with Live Status */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Live Trade & Market Dashboard</h1>
            <p className="text-gray-600 mt-2">Real-time financial data and trade developments</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-3 h-3 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
              <span className="text-sm font-medium">{isLive ? 'LIVE' : 'OFFLINE'}</span>
            </div>
            <p className="text-xs text-gray-500">
              Last update: {lastUpdate ? new Date(lastUpdate).toLocaleTimeString() : 'Never'}
            </p>
          </div>
        </div>
      </div>

      {/* Market Indices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Indian Markets */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            🇮🇳 Indian Markets
            <span className="text-sm text-gray-500 font-normal">(Live)</span>
          </h2>
          <div className="space-y-3">
            {marketData.map((market) => (
              <div key={market.symbol} className="flex justify-between items-center p-3 bg-gray-50 rounded-md">
                <div>
                  <h3 className="font-medium">{market.name}</h3>
                  <p className="text-sm text-gray-600">{market.symbol}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-lg">{market.price.toFixed(2)}</p>
                  <p className={`text-sm ${market.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {market.change >= 0 ? '+' : ''}{market.change.toFixed(2)} ({formatPercent(market.changePercent)})
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Global Markets */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            🌍 Global Markets
            <span className="text-sm text-gray-500 font-normal">(Live)</span>
          </h2>
          <div className="space-y-3">
            {globalMarkets.map((market) => (
              <div key={market.symbol} className="flex justify-between items-center p-3 bg-gray-50 rounded-md">
                <div>
                  <h3 className="font-medium">{market.name}</h3>
                  <p className="text-sm text-gray-600">{market.symbol}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-lg">{RealTimeMarketAPI.formatNumber(market.price)}</p>
                  <p className={`text-sm ${market.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {market.change >= 0 ? '+' : ''}{market.change.toFixed(2)} ({formatPercent(market.changePercent)})
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Economic Indicators */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          📊 Key Economic Indicators
          <span className="text-sm text-gray-500 font-normal">(Live)</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {indicators.map((indicator) => (
            <div key={indicator.name} className="p-4 border border-gray-200 rounded-lg">
              <h3 className="font-medium text-sm text-gray-600 mb-1">{indicator.name}</h3>
              <p className="text-2xl font-bold">{indicator.value}{indicator.unit}</p>
              <div className="flex items-center gap-1 mt-2">
                <span className={`text-sm ${indicator.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {indicator.change >= 0 ? '+' : ''}{indicator.change.toFixed(2)} ({formatPercent(indicator.changePercent)})
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {RealTimeMarketAPI.getTimeAgo(indicator.lastUpdated)} • {indicator.source}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Trade Developments */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-blue-600 bg-opacity-10 flex items-center justify-center">
            <span className="text-xl">📈</span>
          </div>
          <h2 className="text-xl font-semibold">Live Trade Developments</h2>
        </div>
        
        <div className="space-y-4">
          {developments.map((development) => (
            <div key={development.id} className={`p-5 rounded-lg border-l-4 ${getImpactColor(development.impact)}`}>
              <div className="flex items-start gap-3">
                <div className="text-2xl mt-1">{getImpactIcon(development.impact)}</div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-2 flex items-center gap-2 text-gray-900">
                    {development.title}
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`w-5 h-5 ${
                      development.impact === 'positive' ? 'text-green-600' : 
                      development.impact === 'negative' ? 'text-red-600' : 'text-amber-600'
                    }`}>
                      {development.impact === 'positive' ? (
                        <path d="M21.801 10A10 10 0 1 1 17 3.335"></path>
                      ) : development.impact === 'negative' ? (
                        <circle cx="12" cy="12" r="10"></circle>
                      ) : (
                        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"></path>
                      )}
                      {development.impact === 'positive' && <path d="m9 11 3 3L22 4"></path>}
                      {development.impact === 'negative' && (
                        <>
                          <line x1="12" x2="12" y1="8" y2="12"></line>
                          <line x1="12" x2="12.01" y1="16" y2="16"></line>
                        </>
                      )}
                      {development.impact === 'neutral' && (
                        <>
                          <path d="M12 9v4"></path>
                          <path d="M12 17h.01"></path>
                        </>
                      )}
                    </svg>
                  </h3>
                  <p className="text-gray-700 leading-relaxed mb-3">{development.summary}</p>
                  
                  <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                    <span className="font-medium">📂 {development.category}</span>
                    {development.tradeValue && (
                      <span className="font-medium">
                        💰 {RealTimeMarketAPI.formatCurrency(development.tradeValue * 1e9, development.currency)}
                      </span>
                    )}
                    <span className="font-medium">⏱️ {RealTimeMarketAPI.getTimeAgo(development.timestamp)}</span>
                  </div>
                  
                  {development.affectedMarkets.length > 0 && (
                    <div className="mt-2">
                      <span className="text-xs text-gray-500">Affected: </span>
                      {development.affectedMarkets.map((market) => (
                        <span key={market} className="inline-block bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs mr-1 mt-1">
                          {market}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Footer */}
      <div className="text-center text-gray-500 text-sm py-4">
        <p>Real-time data updates every 30 seconds • Last refresh: {new Date().toLocaleTimeString()}</p>
      </div>
    </div>
  );
};

export default LiveTradeDashboard;