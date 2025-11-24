import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  AlertCircle, 
  Download, 
  Share2, 
  RefreshCw, 
  Activity,
  Clock
} from "lucide-react";
import { RealTimeBankingAPI, type BankingRatesData, type BankingRate } from "@/services/realTimeBankingAPI";

const TradeFinanceRates = () => {
  const [ratesData, setRatesData] = useState<BankingRatesData | null>(null);
  const [selectedRate, setSelectedRate] = useState<BankingRate | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [calculatorData, setCalculatorData] = useState<Record<string, {amount: string, tenure: string}>>({});

  useEffect(() => {
    // Initial load
    loadRatesData();
    
    // Real-time subscription - update every 5 minutes
    const unsubscribe = RealTimeBankingAPI.subscribeToRealTimeRates((data) => {
      setRatesData(data);
      setIsLive(true);
      setLastUpdate(new Date().toISOString());
    });

    return unsubscribe;
  }, []);

  const loadRatesData = async () => {
    setLoading(true);
    try {
      const data = await RealTimeBankingAPI.getAllRealTimeRates();
      setRatesData(data);
      setLastUpdate(new Date().toISOString());
    } catch (error) {
      console.error('Failed to load rates data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCalculatorData = (rateId: string) => {
    return calculatorData[rateId] || { amount: "", tenure: "12" };
  };

  const updateCalculatorData = (rateId: string, field: "amount" | "tenure", value: string) => {
    setCalculatorData(prev => ({
      ...prev,
      [rateId]: {
        ...prev[rateId],
        amount: field === "amount" ? value : (prev[rateId]?.amount || ""),
        tenure: field === "tenure" ? value : (prev[rateId]?.tenure || "12")
      }
    }));
  };

  const calculateInterest = (rate: BankingRate, amount: number, months: number) => {
    if (!amount || amount <= 0) return { emi: "0", totalInterest: "0", totalAmount: "0", rate: "0" };
    
    // Use the real-time rate value, ensuring we have the latest data
    let currentRate = rate.numericValue;
    
    // If the rate is 0 or invalid, try to parse from the value string
    if (!currentRate || currentRate === 0) {
      const rateMatch = rate.value.match(/(\d+\.?\d*)/);
      if (rateMatch) {
        currentRate = parseFloat(rateMatch[1]);
      }
    }
    
    // For rate ranges (like "6.25% - 7.50%"), use the midpoint
    if (rate.value.includes('-')) {
      const rangeMatch = rate.value.match(/(\d+\.?\d*)\s*%?\s*-\s*(\d+\.?\d*)/);
      if (rangeMatch) {
        const minRate = parseFloat(rangeMatch[1]);
        const maxRate = parseFloat(rangeMatch[2]);
        currentRate = (minRate + maxRate) / 2;
      }
    }
    
    if (!currentRate || currentRate === 0) {
      return { emi: "0", totalInterest: "0", totalAmount: "0", rate: "0" };
    }
    
    const monthlyRate = currentRate / 100 / 12;
    let emi, totalAmount, totalInterest;
    
    // Handle different loan types
    if (rate.category === 'export' || rate.category === 'trade') {
      // For trade finance, often calculated as simple interest or overdraft facility
      emi = (amount * monthlyRate * Math.pow(1 + monthlyRate, months)) / 
            (Math.pow(1 + monthlyRate, months) - 1);
      totalAmount = emi * months;
      totalInterest = totalAmount - amount;
    } else if (rate.category === 'lc') {
      // LC confirmation charges are typically one-time fees
      const annualCharge = amount * (currentRate / 100);
      const monthlyCharge = annualCharge / 12;
      emi = monthlyCharge;
      totalAmount = annualCharge * (months / 12);
      totalInterest = totalAmount;
    } else if (rate.category === 'deposit') {
      // For deposits, calculate returns
      const annualReturn = amount * (currentRate / 100);
      const monthlyReturn = annualReturn / 12;
      emi = monthlyReturn;
      totalAmount = amount + (annualReturn * (months / 12));
      totalInterest = totalAmount - amount;
    } else {
      // Standard EMI calculation for other types
      emi = (amount * monthlyRate * Math.pow(1 + monthlyRate, months)) / 
            (Math.pow(1 + monthlyRate, months) - 1);
      totalAmount = emi * months;
      totalInterest = totalAmount - amount;
    }
    
    const formatCurrency = (num: number) => {
      return new Intl.NumberFormat('en-IN', {
        maximumFractionDigits: 0
      }).format(Math.round(num));
    };
    
    return { 
      emi: formatCurrency(emi), 
      totalInterest: formatCurrency(totalInterest), 
      totalAmount: formatCurrency(totalAmount),
      rate: currentRate.toFixed(3)
    };
  };

  const handleShare = () => {
    if (!ratesData) return;

    const shareText = `Bank & Trade Finance Rates (${new Date().toLocaleDateString()}):

${ratesData.rates.map(rate => 
  `${rate.label}: ${rate.value} ${rate.status}`
).join('\n')}

Market Status: ${ratesData.marketStatus.toUpperCase()}
Last Updated: ${formatTimeAgo(lastUpdate)}

Get the latest banking and trade finance rates`;

    if (navigator.share) {
      navigator.share({
        title: 'Bank & Trade Finance Rates',
        text: shareText,
      });
    } else {
      navigator.clipboard.writeText(shareText);
      alert('Finance rates copied to clipboard!');
    }
  };

  const handleExport = () => {
    if (!ratesData) return;

    const csvData = ratesData.rates.map(rate => 
      `${rate.label},${rate.value},${rate.change},${rate.status},${rate.source},${rate.currency}`
    ).join('\n');
    
    const blob = new Blob([
      `Rate,Value,Change,Status,Source,Currency,Timestamp\n${csvData}\n,,,,,"Updated: ${new Date().toISOString()}"`
    ], { type: 'text/csv' });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `banking-rates-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatTimeAgo = (dateString: string): string => {
    const now = new Date();
    const updateTime = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - updateTime.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    return `${Math.floor(diffInMinutes / 60)}h ago`;
  };

  const getMarketStatusColor = (status: string): string => {
    switch (status) {
      case 'open': return 'text-green-600 bg-green-100';
      case 'pre-market': return 'text-yellow-600 bg-yellow-100';
      case 'closed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">Bank & Trade Finance Rates</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                <span className="text-xs text-muted-foreground font-medium">
                  {isLive ? 'LIVE' : 'OFFLINE'}
                </span>
                {ratesData && (
                  <Badge 
                    variant="secondary" 
                    className={`text-xs ml-2 ${getMarketStatusColor(ratesData.marketStatus)}`}
                  >
                    {ratesData.marketStatus.toUpperCase()}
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
              onClick={loadRatesData}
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
      
      <CardContent className="space-y-3">
        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center p-8">
            <div className="flex items-center gap-2 text-muted-foreground">
              <RefreshCw className="w-4 h-4 animate-spin" />
              Loading latest rates...
            </div>
          </div>
        )}

        {!loading && ratesData && (
          <>
            {ratesData.rates.map((rate) => (
              <div
                key={rate.id}
                className={`p-4 rounded-lg transition-all cursor-pointer ${
                  selectedRate?.id === rate.id 
                    ? 'bg-primary/10 border-2 border-primary' 
                    : rate.isLive 
                      ? 'bg-green-50 border-2 border-green-200 hover:bg-green-100'
                      : 'bg-muted/50 hover:bg-muted border-2 border-transparent'
                }`}
                onClick={() => setSelectedRate(selectedRate?.id === rate.id ? null : rate)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="font-medium text-foreground">{rate.label}</div>
                      {rate.isLive && (
                        <Badge variant="default" className="text-xs bg-green-600 animate-pulse">
                          LIVE
                        </Badge>
                      )}
                      <Badge variant="outline" className="text-xs">
                        {rate.currency}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">{rate.description}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Source: {rate.source} • {formatTimeAgo(rate.lastUpdated)}
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <span className={`font-bold text-lg ${rate.color}`}>
                      {rate.value}
                    </span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs font-medium ${rate.color}`}>
                        {rate.status}
                      </span>
                      {rate.isLive && (
                        <div className="flex items-center gap-1 text-xs text-green-600">
                          <Activity className="w-3 h-3" />
                          <span>Live</span>
                        </div>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Click for calculator
                    </div>
                  </div>
                </div>
                
                {selectedRate?.id === rate.id && (
                  <div 
                    className="mt-4 pt-4 border-t border-muted" 
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="grid grid-cols-2 gap-4 mb-3">
                      <div>
                        <label className="text-xs text-muted-foreground">Loan Amount (₹)</label>
                        <input
                          type="number"
                          value={getCalculatorData(rate.id).amount}
                          onChange={(e) => updateCalculatorData(rate.id, "amount", e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          placeholder="10,00,000"
                          className="w-full mt-1 p-2 text-sm border rounded focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground">Tenure (Months)</label>
                        <select
                          value={getCalculatorData(rate.id).tenure}
                          onChange={(e) => updateCalculatorData(rate.id, "tenure", e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-full mt-1 p-2 text-sm border rounded focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="6">6 Months</option>
                          <option value="12">12 Months</option>
                          <option value="24">24 Months</option>
                          <option value="36">36 Months</option>
                          <option value="60">60 Months</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className={`p-3 rounded-lg border ${
                      rate.isLive 
                        ? 'bg-gradient-to-r from-green-50 to-blue-50 border-green-200' 
                        : 'bg-gradient-to-r from-gray-50 to-blue-50 border-gray-200'
                    }`}>
                      {rate.isLive && (
                        <div className="flex items-center gap-1 text-xs text-green-600 mb-2">
                          <Activity className="w-3 h-3 animate-pulse" />
                          <span>Calculating with live rate</span>
                        </div>
                      )}
                      {(() => {
                        const currentData = getCalculatorData(rate.id);
                        const amount = parseFloat(currentData.amount) || 1000000;
                        const months = parseInt(currentData.tenure);
                        const calc = calculateInterest(rate, amount, months);
                        
                        return (
                          <>
                            {!currentData.amount && (
                              <div className="text-xs text-blue-600 mb-2">
                                Showing calculation for ₹10,00,000 (default amount)
                              </div>
                            )}
                            <div className="grid grid-cols-3 gap-3 text-sm">
                              <div>
                                <div className="text-xs text-muted-foreground">
                                  {rate.category === 'deposit' ? 'Monthly Return' : 
                                   rate.category === 'lc' ? 'Monthly Fee' : 'Monthly EMI'}
                                </div>
                                <div className="font-bold text-green-600">₹{calc.emi}</div>
                              </div>
                              <div>
                                <div className="text-xs text-muted-foreground">
                                  {rate.category === 'deposit' ? 'Total Earnings' : 
                                   rate.category === 'lc' ? 'Total Fees' : 'Total Interest'}
                                </div>
                                <div className="font-bold text-orange-600">₹{calc.totalInterest}</div>
                              </div>
                              <div>
                                <div className="text-xs text-muted-foreground">
                                  {rate.category === 'deposit' ? 'Maturity Amount' : 'Total Amount'}
                                </div>
                                <div className="font-bold text-blue-600">₹{calc.totalAmount}</div>
                              </div>
                            </div>
                            <div className="flex items-center justify-between mt-2">
                              <div className="text-xs text-muted-foreground">
                                Rate used: {calc.rate}% ({rate.isLive ? 'live' : 'cached'})
                              </div>
                              <div className="text-xs text-muted-foreground">
                                Updated: {formatTimeAgo(rate.lastUpdated)}
                              </div>
                            </div>
                            {rate.change !== 0 && (
                              <div className="text-xs mt-1">
                                <span className={`font-medium ${
                                  rate.change > 0 ? 'text-red-600' : 'text-green-600'
                                }`}>
                                  Rate {rate.change > 0 ? 'increased' : 'decreased'} by {Math.abs(rate.change).toFixed(3)}% since last update
                                  {rate.change > 0 ? ' (higher EMI)' : ' (lower EMI)'}
                                </span>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Market Summary */}
            <div className="pt-4 border-t">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="text-center p-2 bg-green-50 rounded-lg">
                  <div className="text-lg font-bold text-green-600">
                    {ratesData.rates.filter(r => r.isLive).length}
                  </div>
                  <div className="text-xs text-green-700">Live Rates</div>
                </div>
                <div className="text-center p-2 bg-blue-50 rounded-lg">
                  <div className="text-lg font-bold text-blue-600">
                    {ratesData.rates.filter(r => r.category === 'export').length}
                  </div>
                  <div className="text-xs text-blue-700">Export Credit</div>
                </div>
                <div className="text-center p-2 bg-purple-50 rounded-lg">
                  <div className="text-lg font-bold text-purple-600">
                    {ratesData.rates.filter(r => r.category === 'trade').length}
                  </div>
                  <div className="text-xs text-purple-700">Trade Finance</div>
                </div>
                <div className="text-center p-2 bg-orange-50 rounded-lg">
                  <div className="text-lg font-bold text-orange-600">
                    {ratesData.rates.length}
                  </div>
                  <div className="text-xs text-orange-700">Total Rates</div>
                </div>
              </div>
            </div>
            
            <div className="mt-4 p-4 rounded-lg bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-amber-900">Finance Tip</div>
                  <div className="text-xs text-amber-800 mt-1">
                    Export credit rates are typically 2-3% lower than domestic rates. Consider FCNR(B) deposits for better USD rates. 
                    Current market status: {ratesData.marketStatus}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {!loading && !ratesData && (
          <div className="text-center p-8 text-muted-foreground">
            <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Unable to load rates data. Please try refreshing.</p>
            <Button variant="outline" onClick={loadRatesData} className="mt-3">
              Retry
            </Button>
          </div>
        )}

        {lastUpdate && (
          <div className="text-center text-xs text-muted-foreground pt-2">
            Live rates from RBI, Fed, ECB • Last refresh: {new Date(lastUpdate).toLocaleTimeString()}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TradeFinanceRates;