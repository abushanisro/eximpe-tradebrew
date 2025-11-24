import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingDown, TrendingUp, RefreshCw, Download, Calculator, Share2, Wifi, WifiOff, Clock } from "lucide-react";
import { useCurrencyData } from "@/hooks/useCurrencyData";

const CurrencyMarkets = () => {
  const [selectedPair, setSelectedPair] = useState<string | null>(null);
  const [showCalculator, setShowCalculator] = useState(false);
  const [calculatorAmount, setCalculatorAmount] = useState<string>("");
  const [calculatorPair, setCalculatorPair] = useState<string>("USD → INR");
  const [calculatorResult, setCalculatorResult] = useState<string>("8,762.00");

  // Use live currency data
  const { 
    data: currencyData, 
    loading, 
    error, 
    lastUpdate, 
    source, 
    refresh,
    apiUsage 
  } = useCurrencyData('USD');

  const handleRefresh = async () => {
    await refresh();
  };

  const handleExport = () => {
    const data = currencyData.map(pair => 
      `${pair.pair},${pair.rate},${pair.change}%`
    ).join('\n');
    
    const blob = new Blob([`Currency Pair,Rate,Change,Source,Timestamp\n${data}\n,,${source},${new Date().toISOString()}`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `currency-markets-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const calculateQuickConversion = () => {
    if (!calculatorAmount || isNaN(parseFloat(calculatorAmount))) return;
    
    const amount = parseFloat(calculatorAmount);
    let rate = 87.62; // Default USD to INR
    
    switch (calculatorPair) {
      case "USD → INR":
        rate = 87.62;
        break;
      case "EUR → INR":
        rate = 95.24;
        break;
      case "GBP → INR":
        rate = 112.45;
        break;
      case "JPY → INR":
        rate = 0.5873; // Per JPY to INR
        break;
      default:
        rate = 87.62;
    }
    
    const result = amount * rate;
    setCalculatorResult(new Intl.NumberFormat('en-IN').format(result));
  };

  const handleShare = () => {
    const topPairs = currencyData.slice(0, 3);
    const shareText = `Live Currency Rates (${new Date().toLocaleDateString()}) - ${source}:
${topPairs.map(pair => 
  `${pair.pair}: ₹${pair.rate} (${pair.change > 0 ? '+' : ''}${pair.change.toFixed(2)}%)`
).join('\n')}

Last updated: ${lastUpdate}
Check live currency rates: [Your Website Link]`;

    if (navigator.share) {
      navigator.share({
        title: 'Currency Market Rates',
        text: shareText,
      });
    } else {
      navigator.clipboard.writeText(shareText);
      alert('Currency rates copied to clipboard!');
    }
  };


  return (
    <Card className="shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="text-xl">💱</span>
            </div>
            <div>
              <CardTitle className="text-xl">Currency Markets</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                {!loading && !error && (
                  <Badge variant="outline" className="text-xs flex items-center gap-1">
                    <Wifi className="w-3 h-3 text-green-500" />
                    {source}
                  </Badge>
                )}
                {error && (
                  <Badge variant="outline" className="text-xs flex items-center gap-1">
                    <WifiOff className="w-3 h-3 text-red-500" />
                    Error
                  </Badge>
                )}
                {lastUpdate && (
                  <Badge variant="outline" className="text-xs flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {lastUpdate}
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowCalculator(!showCalculator)}
              className="h-8 px-2"
            >
              <Calculator className="w-4 h-4" />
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
              onClick={handleRefresh}
              disabled={loading}
              className="h-8 px-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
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
        {loading && (
          <div className="flex items-center justify-center p-8">
            <div className="flex items-center gap-2 text-muted-foreground">
              <RefreshCw className="w-4 h-4 animate-spin" />
              Loading live currency data...
            </div>
          </div>
        )}
        
        {error && (
          <div className="flex items-center justify-center p-8">
            <div className="text-center">
              <WifiOff className="w-8 h-8 text-red-500 mx-auto mb-2" />
              <div className="text-sm text-red-600">{error}</div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleRefresh}
                className="mt-2"
              >
                Retry
              </Button>
            </div>
          </div>
        )}

        {!loading && !error && currencyData.map((currency) => (
          <div
            key={currency.pair}
            className={`p-4 rounded-lg transition-all cursor-pointer ${
              selectedPair === currency.pair 
                ? 'bg-primary/10 border-2 border-primary' 
                : 'bg-muted/50 hover:bg-muted border-2 border-transparent'
            }`}
            onClick={() => setSelectedPair(selectedPair === currency.pair ? null : currency.pair)}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-foreground">{currency.pair}</div>
                <div className="text-2xl font-bold text-foreground mt-1">₹{currency.rate}</div>
              </div>
              <div className="text-right">
                <div
                  className={`flex items-center gap-1 text-base font-semibold ${
                    currency.trend === "up" ? "highlight-positive" : "highlight-negative"
                  }`}
                  style={{ 
                    color: currency.trend === "up" ? "#26A887" : "#E53E3E", 
                    fontWeight: 600 
                  }}
                >
                  {currency.trend === "up" ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  <span>
                    {currency.change > 0 ? "+" : ""}
                    {currency.change}%
                  </span>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Click for details
                </div>
              </div>
            </div>
            
            {selectedPair === currency.pair && (
              <div className="mt-4 pt-4 border-t border-muted">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">24h High:</span>
                    <span className="ml-2 font-semibold">₹{(parseFloat(currency.rate) + 0.50).toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">24h Low:</span>
                    <span className="ml-2 font-semibold">₹{(parseFloat(currency.rate) - 0.30).toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Volume:</span>
                    <span className="ml-2 font-semibold">$2.4B</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Last Update:</span>
                    <span className="ml-2 font-semibold">{new Date().toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Quick Calculator */}
        {showCalculator && (
          <div className="mt-4 p-4 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
            <div className="text-sm font-semibold mb-3 text-blue-900">Quick Currency Calculator</div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <input 
                  type="number" 
                  value={calculatorAmount}
                  onChange={(e) => setCalculatorAmount(e.target.value)}
                  placeholder="Amount" 
                  className="w-full p-2 text-sm border rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <select 
                  value={calculatorPair}
                  onChange={(e) => setCalculatorPair(e.target.value)}
                  className="w-full p-2 text-sm border rounded focus:ring-2 focus:ring-blue-500"
                >
                  <option>USD → INR</option>
                  <option>EUR → INR</option>
                  <option>GBP → INR</option>
                  <option>JPY → INR</option>
                </select>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Button 
                size="sm" 
                onClick={calculateQuickConversion}
                className="bg-gradient-to-r from-[#26A887] to-[#319795] hover:opacity-90 text-white font-bold rounded border-0 transition-all duration-300"
                style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700 }}
              >
                Calculate
              </Button>
            </div>
            <div className="mt-2 p-2 bg-white rounded text-sm">
              <span className="text-muted-foreground">Result:</span>
              <span className="ml-2 font-bold text-lg">₹{calculatorResult}</span>
            </div>
          </div>
        )}

        <div className="mt-6 p-4 rounded-lg bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200">
          <div className="text-sm font-semibold mb-1 text-blue-900">Market Insight</div>
          <div className="text-sm text-blue-700">
            Range: ₹84.22 - ₹87.89 | Trend: Volatile with upward bias
          </div>
          <div className="text-xs text-blue-600 mt-1">
            Best time to exchange: Early morning (9-11 AM IST)
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CurrencyMarkets;
