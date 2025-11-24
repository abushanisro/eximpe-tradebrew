import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingDown, 
  TrendingUp, 
  Minus, 
  RefreshCw, 
  Activity,
  BarChart3,
  Share2,
  Download
} from "lucide-react";
import { RealTimeCommoditiesAPI, type CommoditiesData, type CommodityPrice } from "@/services/realTimeCommoditiesAPI";

const ExportCommodities = () => {
  const [commoditiesData, setCommoditiesData] = useState<CommoditiesData | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedCommodity, setSelectedCommodity] = useState<CommodityPrice | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [calculatorData, setCalculatorData] = useState<{quantity: string, unit: string}>({
    quantity: '',
    unit: 'tons'
  });

  useEffect(() => {
    // Initial load
    loadCommoditiesData();
    
    // Real-time subscription - update every 2 minutes
    const unsubscribe = RealTimeCommoditiesAPI.subscribeToRealTimePrices((data) => {
      setCommoditiesData(data);
      setIsLive(true);
      setLastUpdate(new Date().toISOString());
    });

    return unsubscribe;
  }, []);

  const loadCommoditiesData = async () => {
    setLoading(true);
    try {
      const data = await RealTimeCommoditiesAPI.getAllRealTimePrices();
      setCommoditiesData(data);
      setLastUpdate(new Date().toISOString());
    } catch (error) {
      console.error('Failed to load commodities data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredCommodities = (): CommodityPrice[] => {
    if (!commoditiesData) return [];
    
    if (selectedCategory === 'all') return commoditiesData.commodities;
    if (selectedCategory === 'gainers') return commoditiesData.commodities.filter(c => c.change > 0);
    if (selectedCategory === 'losers') return commoditiesData.commodities.filter(c => c.change < 0);
    return commoditiesData.commodities.filter(c => c.category === selectedCategory);
  };

  const calculateCommodityValue = (commodity: CommodityPrice) => {
    const quantity = parseFloat(calculatorData.quantity) || 1;
    
    // Extract numeric value from price string
    let pricePerUnit = commodity.numericValue;
    if (!pricePerUnit) {
      const priceMatch = commodity.value.match(/[\d,]+\.?\d*/);
      if (priceMatch) {
        pricePerUnit = parseFloat(priceMatch[0].replace(/,/g, ''));
      }
    }

    if (!pricePerUnit) return { totalValue: "0", pricePerUnit: "0", currency: "USD" };

    // Convert units if needed
    let adjustedQuantity = quantity;
    if (calculatorData.unit === 'kg' && commodity.unit.includes('MT')) {
      adjustedQuantity = quantity / 1000; // Convert kg to MT
    } else if (calculatorData.unit === 'tons' && commodity.unit.includes('kg')) {
      adjustedQuantity = quantity * 1000; // Convert tons to kg
    } else if (calculatorData.unit === 'ounces' && commodity.unit.includes('oz')) {
      adjustedQuantity = quantity; // Same unit
    }

    const totalValue = pricePerUnit * adjustedQuantity;
    const change24h = totalValue * (commodity.changePercent / 100);

    return {
      totalValue: new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: commodity.currency
      }).format(totalValue),
      pricePerUnit: new Intl.NumberFormat('en-US', {
        style: 'currency', 
        currency: commodity.currency
      }).format(pricePerUnit),
      currency: commodity.currency,
      change24h: new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: commodity.currency,
        signDisplay: 'always'
      }).format(change24h),
      changePercent: commodity.changePercent
    };
  };

  const handleShare = () => {
    if (!commoditiesData) return;

    const shareText = `Export Commodities Prices (${new Date().toLocaleDateString()}):

${commoditiesData.commodities.slice(0, 5).map(commodity => 
  `${commodity.name}: ${commodity.value} (${commodity.changePercent > 0 ? '+' : ''}${commodity.changePercent.toFixed(2)}%)`
).join('\n')}

Market Summary: ${commoditiesData.gainers} gainers, ${commoditiesData.losers} losers
Market Status: ${commoditiesData.marketStatus.toUpperCase()}

Get the latest commodity prices`;

    if (navigator.share) {
      navigator.share({
        title: 'Export Commodities Prices',
        text: shareText,
      });
    } else {
      navigator.clipboard.writeText(shareText);
      alert('Commodity prices copied to clipboard!');
    }
  };

  const handleExport = () => {
    if (!commoditiesData) return;

    const csvData = commoditiesData.commodities.map(commodity => 
      `${commodity.name},${commodity.value},${commodity.change},${commodity.changePercent.toFixed(2)}%,${commodity.category},${commodity.source},${commodity.currency}`
    ).join('\n');
    
    const blob = new Blob([
      `Commodity,Price,Change,Change%,Category,Source,Currency,Timestamp\n${csvData}\n,,,,,,"Updated: ${new Date().toISOString()}"`
    ], { type: 'text/csv' });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `commodities-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatTimeAgo = (dateString: string): string => {
    return RealTimeCommoditiesAPI.getTimeAgo(dateString);
  };

  const getMarketStatusColor = (status: string): string => {
    switch (status) {
      case 'open': return 'text-green-600 bg-green-100';
      case 'pre-market': return 'text-yellow-600 bg-yellow-100';
      case 'closed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const categories = [
    { id: 'all', name: 'All' },
    { id: 'gainers', name: 'Gainers' },
    { id: 'losers', name: 'Losers' },
    { id: 'precious', name: 'Precious' },
    { id: 'energy', name: 'Energy' },
    { id: 'agriculture', name: 'Agriculture' }
  ];

  return (
    <Card className="shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">Key Export Commodities</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                <span className="text-xs text-muted-foreground font-medium">
                  {isLive ? 'LIVE' : 'OFFLINE'}
                </span>
                {commoditiesData && (
                  <Badge 
                    variant="secondary" 
                    className={`text-xs ml-2 ${getMarketStatusColor(commoditiesData.marketStatus)}`}
                  >
                    {commoditiesData.marketStatus.toUpperCase()}
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {lastUpdate && (
              <Badge variant="outline" className="text-xs">
                Updated {formatTimeAgo(lastUpdate)}
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={loadCommoditiesData}
              disabled={loading}
              className="h-8 px-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleShare}
              className="h-8 px-2"
            >
              <Share2 className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleExport}
              className="h-8 px-2"
            >
              <Download className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Category Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
              className="flex-shrink-0"
            >
              {category.name}
              {category.id === 'gainers' && commoditiesData && (
                <Badge variant="secondary" className="ml-2 text-xs">
                  {commoditiesData.gainers}
                </Badge>
              )}
              {category.id === 'losers' && commoditiesData && (
                <Badge variant="secondary" className="ml-2 text-xs">
                  {commoditiesData.losers}
                </Badge>
              )}
            </Button>
          ))}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center p-8">
            <div className="flex items-center gap-2 text-muted-foreground">
              <RefreshCw className="w-4 h-4 animate-spin" />
              Loading commodity prices...
            </div>
          </div>
        )}

        {!loading && commoditiesData && (
          <>
            <div className="space-y-3">
              {getFilteredCommodities().map((commodity) => (
                <div
                  key={commodity.id}
                  className={`p-4 rounded-lg transition-all cursor-pointer ${
                    selectedCommodity?.id === commodity.id
                      ? 'bg-primary/10 border-2 border-primary'
                      : commodity.isLive 
                        ? 'bg-green-50 border-2 border-green-200 hover:bg-green-100'
                        : 'bg-muted/50 hover:bg-muted border border-border/50'
                  }`}
                  onClick={() => setSelectedCommodity(selectedCommodity?.id === commodity.id ? null : commodity)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="font-semibold text-foreground">{commodity.name}</div>
                        {commodity.isLive && (
                          <Badge variant="default" className="text-xs bg-green-600 animate-pulse">
                            LIVE
                          </Badge>
                        )}
                        <Badge 
                          variant="outline" 
                          className="text-xs"
                        >
                          {commodity.category.toUpperCase()}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {commodity.currency}
                        </Badge>
                      </div>
                      <div className="text-xl font-bold text-foreground">{commodity.value}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {commodity.description}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Source: {commodity.source} • {formatTimeAgo(commodity.lastUpdated)}
                      </div>
                      {(commodity.dayHigh || commodity.dayLow) && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Day Range: {commodity.dayLow} - {commodity.dayHigh}
                        </div>
                      )}
                    </div>
                    
                    <div className="text-right ml-4">
                      <div
                        className={`flex items-center gap-1 text-sm font-semibold ${
                          commodity.trend === "up"
                            ? "text-green-600"
                            : commodity.trend === "down"
                            ? "text-red-600"
                            : "text-gray-600"
                        }`}
                      >
                        {commodity.trend === "up" ? (
                          <TrendingUp className="w-4 h-4" />
                        ) : commodity.trend === "down" ? (
                          <TrendingDown className="w-4 h-4" />
                        ) : (
                          <Minus className="w-4 h-4" />
                        )}
                        <span>
                          {commodity.changePercent > 0 ? '+' : ''}{commodity.changePercent.toFixed(2)}%
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Change: {commodity.change > 0 ? '+' : ''}{commodity.change.toFixed(2)}
                      </div>
                      {commodity.isLive && (
                        <div className="flex items-center gap-1 text-xs text-green-600 mt-1">
                          <Activity className="w-3 h-3" />
                          <span>Live</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="text-xs text-muted-foreground mt-1">
                      Click for price calculator
                    </div>
                  </div>

                  {/* Price Calculator */}
                  {selectedCommodity?.id === commodity.id && (
                    <div 
                      className="mt-4 pt-4 border-t border-muted" 
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <div>
                          <label className="text-xs text-muted-foreground">Quantity</label>
                          <input
                            type="number"
                            value={calculatorData.quantity}
                            onChange={(e) => setCalculatorData(prev => ({ ...prev, quantity: e.target.value }))}
                            onClick={(e) => e.stopPropagation()}
                            placeholder="100"
                            className="w-full mt-1 p-2 text-sm border rounded focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground">Unit</label>
                          <select
                            value={calculatorData.unit}
                            onChange={(e) => setCalculatorData(prev => ({ ...prev, unit: e.target.value }))}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full mt-1 p-2 text-sm border rounded focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="tons">Metric Tons</option>
                            <option value="kg">Kilograms</option>
                            <option value="ounces">Ounces</option>
                            <option value="quintals">Quintals</option>
                          </select>
                        </div>
                      </div>

                      <div className={`p-3 rounded-lg border ${
                        commodity.isLive 
                          ? 'bg-gradient-to-r from-green-50 to-blue-50 border-green-200' 
                          : 'bg-gradient-to-r from-gray-50 to-blue-50 border-gray-200'
                      }`}>
                        {commodity.isLive && (
                          <div className="flex items-center gap-1 text-xs text-green-600 mb-2">
                            <Activity className="w-3 h-3 animate-pulse" />
                            <span>Calculating with live price</span>
                          </div>
                        )}
                        
                        {(() => {
                          const quantity = parseFloat(calculatorData.quantity) || 100;
                          const calc = calculateCommodityValue(commodity);
                          
                          return (
                            <>
                              {!calculatorData.quantity && (
                                <div className="text-xs text-blue-600 mb-2">
                                  Showing calculation for 100 {calculatorData.unit} (default quantity)
                                </div>
                              )}
                              <div className="grid grid-cols-2 gap-3 text-sm">
                                <div>
                                  <div className="text-xs text-muted-foreground">Current Price</div>
                                  <div className="font-bold text-green-600">{calc.pricePerUnit}{commodity.unit}</div>
                                </div>
                                <div>
                                  <div className="text-xs text-muted-foreground">Total Value</div>
                                  <div className="font-bold text-blue-600">{calc.totalValue}</div>
                                </div>
                              </div>
                              
                              {commodity.changePercent !== 0 && (
                                <div className="mt-3 pt-2 border-t border-muted/50">
                                  <div className="text-xs text-muted-foreground mb-1">24h Change Impact</div>
                                  <div className={`text-sm font-semibold ${
                                    commodity.changePercent > 0 ? 'text-green-600' : 'text-red-600'
                                  }`}>
                                    {calc.change24h} ({commodity.changePercent > 0 ? '+' : ''}{commodity.changePercent.toFixed(2)}%)
                                  </div>
                                </div>
                              )}
                              
                              <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                                <span>Price from: {commodity.source}</span>
                                <span>Updated: {formatTimeAgo(commodity.lastUpdated)}</span>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Market Summary */}
            <div className="pt-4 border-t">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="text-center p-2 bg-green-50 rounded-lg">
                  <div className="text-lg font-bold text-green-600">
                    {commoditiesData.gainers}
                  </div>
                  <div className="text-xs text-green-700">Gainers</div>
                </div>
                <div className="text-center p-2 bg-red-50 rounded-lg">
                  <div className="text-lg font-bold text-red-600">
                    {commoditiesData.losers}
                  </div>
                  <div className="text-xs text-red-700">Losers</div>
                </div>
                <div className="text-center p-2 bg-blue-50 rounded-lg">
                  <div className="text-lg font-bold text-blue-600">
                    {commoditiesData.commodities.filter(c => c.isLive).length}
                  </div>
                  <div className="text-xs text-blue-700">Live Prices</div>
                </div>
                <div className="text-center p-2 bg-purple-50 rounded-lg">
                  <div className="text-lg font-bold text-purple-600">
                    {commoditiesData.commodities.length}
                  </div>
                  <div className="text-xs text-purple-700">Total Items</div>
                </div>
              </div>
            </div>

            {/* Top Movers */}
            {commoditiesData.commodities.length > 5 && (
              <div className="pt-4 border-t">
                <h4 className="text-sm font-semibold text-foreground mb-3">Top Movers</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Top Gainer */}
                  {commoditiesData.gainers > 0 && (
                    <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                      <div className="text-xs text-green-700 font-medium mb-1">Top Gainer</div>
                      {(() => {
                        const topGainer = commoditiesData.commodities
                          .filter(c => c.change > 0)
                          .sort((a, b) => b.changePercent - a.changePercent)[0];
                        
                        return topGainer ? (
                          <>
                            <div className="font-semibold text-green-900">{topGainer.name}</div>
                            <div className="text-sm text-green-700">
                              +{topGainer.changePercent.toFixed(2)}% ({topGainer.value})
                            </div>
                          </>
                        ) : (
                          <div className="text-sm text-green-700">No gainers today</div>
                        );
                      })()}
                    </div>
                  )}
                  
                  {/* Top Loser */}
                  {commoditiesData.losers > 0 && (
                    <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                      <div className="text-xs text-red-700 font-medium mb-1">Top Loser</div>
                      {(() => {
                        const topLoser = commoditiesData.commodities
                          .filter(c => c.change < 0)
                          .sort((a, b) => a.changePercent - b.changePercent)[0];
                        
                        return topLoser ? (
                          <>
                            <div className="font-semibold text-red-900">{topLoser.name}</div>
                            <div className="text-sm text-red-700">
                              {topLoser.changePercent.toFixed(2)}% ({topLoser.value})
                            </div>
                          </>
                        ) : (
                          <div className="text-sm text-red-700">No losers today</div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {!loading && commoditiesData && getFilteredCommodities().length === 0 && (
          <div className="text-center p-8 text-muted-foreground">
            <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No commodities found for the selected filter.</p>
            <Button variant="outline" onClick={() => setSelectedCategory('all')} className="mt-3">
              Show All Commodities
            </Button>
          </div>
        )}

        {!loading && !commoditiesData && (
          <div className="text-center p-8 text-muted-foreground">
            <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Unable to load commodity data. Please try refreshing.</p>
            <Button variant="outline" onClick={loadCommoditiesData} className="mt-3">
              Retry
            </Button>
          </div>
        )}

        {lastUpdate && (
          <div className="text-center text-xs text-muted-foreground pt-2">
            Live prices from MCX, NCDEX, COMEX • Last refresh: {new Date(lastUpdate).toLocaleTimeString()}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ExportCommodities;