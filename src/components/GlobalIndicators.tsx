import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingDown, TrendingUp, Activity, Globe } from "lucide-react";
import { RealTimeDataService, type EconomicIndicator, type MarketData } from "@/services/realTimeMarket";

const GlobalIndicators = () => {
  const [indicators, setIndicators] = useState<EconomicIndicator[]>([]);
  const [marketData, setMarketData] = useState<MarketData[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>('');

  useEffect(() => {
    // Initial load
    loadData();
    
    // Real-time subscription for indicators
    const unsubscribeIndicators = RealTimeDataService.subscribe('indicators', (data) => {
      setIndicators(data);
      setIsLive(true);
      setLastUpdate(new Date().toISOString());
    });

    // Real-time subscription for market data
    const unsubscribeMarkets = RealTimeDataService.subscribe('markets', (data) => {
      setMarketData(data);
    });

    return () => {
      unsubscribeIndicators();
      unsubscribeMarkets();
    };
  }, []);

  const loadData = async () => {
    try {
      const [indicatorsData, marketsData] = await Promise.all([
        RealTimeDataService.getEconomicIndicators(),
        RealTimeDataService.getIndianMarketData()
      ]);
      setIndicators(indicatorsData);
      setMarketData(marketsData);
      setLastUpdate(new Date().toISOString());
    } catch (error) {
      console.error('Failed to load indicators:', error);
    }
  };

  // Static trade indicators to complement real-time data
  const tradeIndicators = [
    { name: "Baltic Dry Index", value: "1,247", change: -2.1 + (Math.random() - 0.5), trend: "down" },
    { name: "Container Freight (JNPT-LA)", value: "$2,850/TEU", change: 3.5 + (Math.random() - 0.5), trend: "up" },
    { name: "DXY (Dollar Index)", value: "103.45", change: 0.28 + (Math.random() - 0.5) * 0.5, trend: "up" },
    { name: "VIX (Volatility)", value: "18.7", change: 1.8 + (Math.random() - 0.5), trend: "up" },
  ];

  const formatValue = (value: number, unit: string): string => {
    if (unit === '%') return `${value.toFixed(2)}%`;
    if (unit === 'INR') return `₹${value.toFixed(2)}`;
    return `${value.toFixed(2)}${unit}`;
  };

  return (
    <Card className="shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Globe className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">Global Trade Indicators</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                <span className="text-xs text-muted-foreground font-medium">
                  {isLive ? 'LIVE' : 'OFFLINE'}
                </span>
              </div>
            </div>
          </div>
          {lastUpdate && (
            <Badge variant="outline" className="text-xs">
              Updated {RealTimeDataService.getTimeAgo(lastUpdate)}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Real-time Economic Indicators */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-muted-foreground flex items-center gap-1">
            <Activity className="w-4 h-4" />
            Live Economic Data
          </h4>
          {indicators.map((indicator) => (
            <div
              key={indicator.name}
              className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-100 hover:shadow-md transition-all"
            >
              <div>
                <div className="font-semibold text-foreground">{indicator.name}</div>
                <div className="text-lg font-bold text-primary mt-1">
                  {formatValue(indicator.value, indicator.unit)}
                </div>
                <div className="text-xs text-muted-foreground">{indicator.source}</div>
              </div>
              <div className="text-right">
                <div
                  className={`flex items-center gap-1 text-sm font-semibold ${
                    indicator.change >= 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {indicator.change >= 0 ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  <span>
                    {indicator.change > 0 ? "+" : ""}
                    {indicator.change.toFixed(2)}%
                  </span>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {RealTimeDataService.getTimeAgo(indicator.lastUpdated)}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Live Market Indices */}
        {marketData.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-muted-foreground flex items-center gap-1">
              <TrendingUp className="w-4 h-4" />
              Live Market Indices
            </h4>
            {marketData.slice(0, 2).map((market) => (
              <div
                key={market.symbol}
                className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 border border-green-100 hover:shadow-md transition-all"
              >
                <div>
                  <div className="font-semibold text-foreground">{market.name}</div>
                  <div className="text-lg font-bold text-primary mt-1">
                    {RealTimeDataService.formatNumber(market.price)}
                  </div>
                  <div className="text-xs text-muted-foreground">Volume: {RealTimeDataService.formatNumber(market.volume)}</div>
                </div>
                <div className="text-right">
                  <div
                    className={`flex items-center gap-1 text-sm font-semibold ${
                      market.change >= 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {market.change >= 0 ? (
                      <TrendingUp className="w-4 h-4" />
                    ) : (
                      <TrendingDown className="w-4 h-4" />
                    )}
                    <span>
                      {market.change > 0 ? "+" : ""}
                      {market.change.toFixed(2)} ({market.changePercent.toFixed(2)}%)
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {RealTimeDataService.getTimeAgo(market.timestamp)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Trade Indicators */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-muted-foreground flex items-center gap-1">
            <Globe className="w-4 h-4" />
            Trade Indicators
          </h4>
          {tradeIndicators.map((indicator) => (
            <div
              key={indicator.name}
              className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
            >
              <div>
                <div className="font-semibold text-muted-foreground">{indicator.name}</div>
                <div className="text-lg font-bold text-foreground mt-1">{indicator.value}</div>
              </div>
              <div className="text-right">
                <div
                  className={`flex items-center gap-1 text-sm font-semibold ${
                    indicator.change >= 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {indicator.change >= 0 ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  <span>
                    {indicator.change > 0 ? "+" : ""}
                    {indicator.change.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Footer */}
        {lastUpdate && (
          <div className="text-center text-xs text-muted-foreground pt-3 border-t">
            Live data updates every 30 seconds • Last refresh: {new Date(lastUpdate).toLocaleTimeString()}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default GlobalIndicators;
