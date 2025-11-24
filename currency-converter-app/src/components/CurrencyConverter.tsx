import React, { useState, useEffect } from 'react';
import { CurrencyAPI } from '../services/api';

interface Currency {
  code: string;
  name: string;
}

const CurrencyConverter: React.FC = () => {
  const [amount, setAmount] = useState<string>('1');
  const [fromCurrency, setFromCurrency] = useState<string>('USD');
  const [toCurrency, setToCurrency] = useState<string>('EUR');
  const [result, setResult] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [currencies, setCurrencies] = useState<Currency[]>([]);

  useEffect(() => {
    loadCurrencies();
  }, []);

  const loadCurrencies = async () => {
    try {
      const symbols = await CurrencyAPI.getSupportedCurrencies();
      const currencyList = Object.entries(symbols).map(([code, name]) => ({
        code,
        name
      }));
      setCurrencies(currencyList);
    } catch (error) {
      console.error('Failed to load currencies:', error);
      setCurrencies([
        { code: 'USD', name: 'US Dollar' },
        { code: 'EUR', name: 'Euro' },
        { code: 'GBP', name: 'British Pound' },
        { code: 'JPY', name: 'Japanese Yen' },
        { code: 'CAD', name: 'Canadian Dollar' }
      ]);
    }
  };

  const handleConvert = async () => {
    if (!amount || isNaN(Number(amount))) {
      setError('Please enter a valid amount');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const conversion = await CurrencyAPI.convertCurrency(
        Number(amount),
        fromCurrency,
        toCurrency
      );
      setResult(conversion.result);
    } catch (error) {
      setError('Failed to convert currency. Please try again.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setResult(null);
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-center mb-6">Currency Converter</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter amount"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              From
            </label>
            <select
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {currencies.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} - {currency.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              To
            </label>
            <select
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {currencies.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} - {currency.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-center">
          <button
            onClick={swapCurrencies}
            className="px-4 py-2 text-blue-600 hover:text-blue-800 focus:outline-none"
          >
            ⇄ Swap
          </button>
        </div>

        <button
          onClick={handleConvert}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {loading ? 'Converting...' : 'Convert'}
        </button>

        {error && (
          <div className="text-red-600 text-sm text-center">{error}</div>
        )}

        {result !== null && !loading && (
          <div className="bg-green-50 border border-green-200 rounded-md p-4">
            <div className="text-center">
              <span className="text-lg font-semibold">
                {amount} {fromCurrency} = {result.toFixed(2)} {toCurrency}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CurrencyConverter;