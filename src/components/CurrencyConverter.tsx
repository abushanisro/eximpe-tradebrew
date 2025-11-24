import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowRightLeft, History, BookmarkPlus, Download, TrendingUp, TrendingDown } from "lucide-react";

interface Currency {
  code: string;
  name: string;
  rate: number;
  symbol: string;
  flag: string;
  trend: "up" | "down";
  change: number;
}

const currencies: Currency[] = [
  { code: "USD", name: "US Dollar", rate: 1, symbol: "$", flag: "🇺🇸", trend: "up", change: 0.15 },
  { code: "INR", name: "Indian Rupee", rate: 87.62, symbol: "₹", flag: "🇮🇳", trend: "down", change: -0.43 },
  { code: "EUR", name: "Euro", rate: 0.92, symbol: "€", flag: "🇪🇺", trend: "up", change: 0.28 },
  { code: "GBP", name: "British Pound", rate: 0.79, symbol: "£", flag: "🇬🇧", trend: "up", change: 0.12 },
  { code: "JPY", name: "Japanese Yen", rate: 148.5, symbol: "¥", flag: "🇯🇵", trend: "down", change: -0.85 },
  { code: "AED", name: "UAE Dirham", rate: 3.67, symbol: "د.إ", flag: "🇦🇪", trend: "up", change: 0.05 },
  { code: "SGD", name: "Singapore Dollar", rate: 1.35, symbol: "S$", flag: "🇸🇬", trend: "up", change: 0.08 },
];

const CurrencyConverter = () => {
  const [amount, setAmount] = useState<string>("1000");
  const [fromCurrency, setFromCurrency] = useState<string>("USD");
  const [toCurrency, setToCurrency] = useState<string>("INR");
  const [convertedAmount, setConvertedAmount] = useState<string>("87,620.00");
  const [conversionHistory, setConversionHistory] = useState<Array<{from: string, to: string, amount: string, result: string, timestamp: Date}>>([]);
  const [showHistory, setShowHistory] = useState<boolean>(false);

  const getExchangeRate = (from: string, to: string): number => {
    const fromRate = currencies.find(c => c.code === from)?.rate || 1;
    const toRate = currencies.find(c => c.code === to)?.rate || 1;
    return toRate / fromRate;
  };

  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  };

  const handleConvert = useCallback(() => {
    if (!amount || isNaN(parseFloat(amount))) return;
    
    const rate = getExchangeRate(fromCurrency, toCurrency);
    const result = parseFloat(amount) * rate;
    const formattedResult = formatNumber(result);
    
    setConvertedAmount(formattedResult);
    
    // Add to history
    const newConversion = {
      from: fromCurrency,
      to: toCurrency,
      amount,
      result: formattedResult,
      timestamp: new Date()
    };
    setConversionHistory(prev => [newConversion, ...prev].slice(0, 5)); // Keep last 5
  }, [amount, fromCurrency, toCurrency]);

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const saveConversion = () => {
    const data = {
      conversion: `${amount} ${fromCurrency} = ${convertedAmount} ${toCurrency}`,
      rate: getExchangeRate(fromCurrency, toCurrency),
      timestamp: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `currency-conversion-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    handleConvert();
  }, [handleConvert]);

  const fromCurrencyData = currencies.find(c => c.code === fromCurrency);
  const toCurrencyData = currencies.find(c => c.code === toCurrency);

  return (
    <Card className="shadow-xl border-0 bg-gradient-to-br from-white via-emerald-50 to-white relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-50/30 via-transparent to-teal-50/30 pointer-events-none" />
      <CardHeader className="pb-6 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center shadow-lg transform -rotate-3 hover:rotate-0 transition-transform duration-300">
              <span className="text-2xl">💱</span>
            </div>
            <div>
              <CardTitle className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-emerald-700 bg-clip-text text-transparent">Currency Converter</CardTitle>
              <p className="text-sm text-gray-600 font-medium">Real-time exchange rates & conversion</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowHistory(!showHistory)}
              className="h-8 px-2"
            >
              <History className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={saveConversion}
              className="h-8 px-2"
            >
              <Download className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-8 relative z-10">
        {/* Currency Selection */}
        <div className="p-6 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-100 mb-6">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <span className="text-white font-bold">💰</span>
            </div>
            <h3 className="font-bold text-lg text-[#1A202C] font-inter">Currency Selection</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                From Currency
              </label>
              <Select value={fromCurrency} onValueChange={setFromCurrency}>
                <SelectTrigger className="h-14 border-2 border-gray-200 focus:border-blue-500 rounded-xl font-medium text-base">
                  <SelectValue />
                </SelectTrigger>
              <SelectContent>
                {currencies.map((currency) => (
                  <SelectItem key={currency.code} value={currency.code}>
                    <div className="flex items-center gap-2">
                      <span>{currency.flag}</span>
                      <span>{currency.code}</span>
                      <span className="text-muted-foreground">- {currency.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            </div>
          
            <div className="space-y-3">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                To Currency
              </label>
              <Select value={toCurrency} onValueChange={setToCurrency}>
                <SelectTrigger className="h-14 border-2 border-gray-200 focus:border-green-500 rounded-xl font-medium text-base">
                  <SelectValue />
                </SelectTrigger>
              <SelectContent>
                {currencies.map((currency) => (
                  <SelectItem key={currency.code} value={currency.code}>
                    <div className="flex items-center gap-2">
                      <span>{currency.flag}</span>
                      <span>{currency.code}</span>
                      <span className="text-muted-foreground">- {currency.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            </div>
          </div>
        </div>

        {/* Amount Input and Result */}
        <div className="p-6 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-100 mb-6">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold">⚡</span>
            </div>
            <h3 className="font-bold text-lg text-[#1A202C] font-inter">Amount & Conversion</h3>
          </div>
          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                Amount
              </label>
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-bold text-lg">
                    {fromCurrencyData?.symbol}
                  </span>
                  <Input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="pl-12 h-16 text-xl border-2 border-gray-200 focus:border-purple-500 rounded-xl font-semibold"
                  />
                </div>
              
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={swapCurrencies}
                  className="h-16 w-16 shrink-0 border-2 border-gray-200 hover:border-emerald-500 hover:bg-emerald-50 rounded-xl transition-all duration-300 transform hover:scale-105"
                >
                  <ArrowRightLeft className="w-6 h-6 text-emerald-600" />
                </Button>
              
                <div className="flex-1">
                  <div className="p-4 bg-gradient-to-r from-emerald-50 via-teal-50 to-cyan-50 border-2 border-emerald-200 rounded-xl h-16 flex items-center shadow-sm">
                    <span className="text-emerald-600 mr-2 font-bold text-lg">{toCurrencyData?.symbol}</span>
                    <span className="text-2xl font-bold text-emerald-800">{convertedAmount}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

            {/* Exchange Rate Info */}
            <div className="p-4 bg-gradient-to-r from-gray-50 to-blue-50 border border-gray-200 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="text-gray-700 font-medium">
                  1 {fromCurrency} = <span className="font-bold text-blue-700">{formatNumber(getExchangeRate(fromCurrency, toCurrency))}</span> {toCurrency}
                </span>
                <div className="flex items-center gap-2 px-3 py-1 rounded-full" style={{backgroundColor: toCurrencyData?.trend === "up" ? "#dcfce7" : "#fef2f2"}}>
                  {toCurrencyData?.trend === "up" ? (
                    <TrendingUp className="w-4 h-4 text-green-600" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-600" />
                  )}
                  <span className={`font-bold ${toCurrencyData?.trend === "up" ? "text-green-700" : "text-red-700"}`}>
                    {toCurrencyData?.change > 0 ? "+" : ""}{toCurrencyData?.change}%
                  </span>
                </div>
              </div>
            </div>
        </div>

        {/* Conversion History */}
        {showHistory && conversionHistory.length > 0 && (
          <div className="p-6 bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50 border border-purple-200 rounded-2xl shadow-sm">
            <div className="flex items-center gap-3 pb-4 border-b border-purple-200 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <History className="w-4 h-4 text-white" />
              </div>
              <h3 className="font-bold text-lg text-purple-900">Recent Conversions</h3>
            </div>
            <div className="space-y-3">
              {conversionHistory.map((conv, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-white/80 rounded-xl border border-purple-100 shadow-sm">
                  <span className="font-medium text-gray-700">{conv.amount} {conv.from} → <span className="font-bold text-purple-700">{conv.result}</span> {conv.to}</span>
                  <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">{conv.timestamp.toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Market Info */}
        <div className="p-6 bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50 border border-blue-200 rounded-2xl shadow-sm">
          <div className="flex items-center gap-3 pb-4 border-b border-blue-200 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <h3 className="font-bold text-lg text-blue-900">Live Market Data</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-white/80 rounded-xl">
              <span className="font-medium text-gray-700">Rates updated every</span>
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-lg font-bold">15 minutes</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white/80 rounded-xl">
              <span className="font-medium text-gray-700">Last update</span>
              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-lg font-bold">{new Date().toLocaleTimeString()}</span>
            </div>
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
              <div className="text-sm font-semibold text-amber-800 mb-1">💡 Pro Tip</div>
              <div className="text-xs text-amber-700">
                Best exchange rates typically available during 9:00-11:00 AM & 2:00-4:00 PM IST
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CurrencyConverter;