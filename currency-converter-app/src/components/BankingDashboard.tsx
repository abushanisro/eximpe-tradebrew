import React, { useState, useEffect } from 'react';
import { RaiffeisenBankingAPI, type BankAccount, type Transaction } from '../services/bankingApi';

const BankingDashboard: React.FC = () => {
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<BankAccount | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [authToken, setAuthToken] = useState<string>('');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  useEffect(() => {
    if (isAuthenticated && authToken) {
      RaiffeisenBankingAPI.setAuthToken(authToken);
      loadAccounts();
    }
  }, [isAuthenticated, authToken]);

  useEffect(() => {
    if (selectedAccount) {
      loadTransactions(selectedAccount.id);
    }
  }, [selectedAccount]);

  const handleLogin = async () => {
    if (!authToken.trim()) {
      setError('Please enter an authentication token');
      return;
    }

    setLoading(true);
    setError('');

    try {
      RaiffeisenBankingAPI.setAuthToken(authToken);
      await RaiffeisenBankingAPI.healthCheck();
      setIsAuthenticated(true);
    } catch (error) {
      setError('Authentication failed. Please check your token.');
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const loadAccounts = async () => {
    setLoading(true);
    setError('');

    try {
      const accountsData = await RaiffeisenBankingAPI.getAccounts();
      setAccounts(accountsData);
      if (accountsData.length > 0) {
        setSelectedAccount(accountsData[0]);
      }
    } catch (error) {
      setError('Failed to load accounts');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadTransactions = async (accountId: string) => {
    setLoading(true);
    setError('');

    try {
      const transactionsData = await RaiffeisenBankingAPI.getTransactions(accountId, {
        limit: 10
      });
      setTransactions(transactionsData);
    } catch (error) {
      setError('Failed to load transactions');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-center mb-6">Raiffeisen Banking</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Authentication Token
            </label>
            <input
              type="password"
              value={authToken}
              onChange={(e) => setAuthToken(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your API token"
            />
          </div>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Login'}
          </button>

          {error && (
            <div className="text-red-600 text-sm text-center">{error}</div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Banking Dashboard</h2>
        <button
          onClick={() => setIsAuthenticated(false)}
          className="text-gray-600 hover:text-gray-800"
        >
          Logout
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Accounts Section */}
        <div>
          <h3 className="text-xl font-semibold mb-4">Accounts</h3>
          
          {loading && accounts.length === 0 ? (
            <div className="text-center py-4">Loading accounts...</div>
          ) : (
            <div className="space-y-3">
              {accounts.map((account) => (
                <div
                  key={account.id}
                  onClick={() => setSelectedAccount(account)}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedAccount?.id === account.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium">{account.accountType}</h4>
                      <p className="text-sm text-gray-600">{account.accountNumber}</p>
                      {account.iban && (
                        <p className="text-xs text-gray-500">IBAN: {account.iban}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">
                        {formatCurrency(account.balance, account.currency)}
                      </p>
                      <p className="text-sm text-gray-600">{account.currency}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Transactions Section */}
        <div>
          <h3 className="text-xl font-semibold mb-4">
            Recent Transactions
            {selectedAccount && (
              <span className="text-sm font-normal text-gray-600 ml-2">
                ({selectedAccount.accountNumber})
              </span>
            )}
          </h3>

          {selectedAccount ? (
            loading ? (
              <div className="text-center py-4">Loading transactions...</div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="p-3 border border-gray-200 rounded-lg"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{transaction.description}</p>
                        <p className="text-xs text-gray-600">{formatDate(transaction.date)}</p>
                        <span className={`inline-block px-2 py-1 rounded-full text-xs ${
                          transaction.status === 'completed' 
                            ? 'bg-green-100 text-green-800'
                            : transaction.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {transaction.status}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${
                          transaction.type === 'credit' 
                            ? 'text-green-600' 
                            : 'text-red-600'
                        }`}>
                          {transaction.type === 'credit' ? '+' : '-'}
                          {formatCurrency(Math.abs(transaction.amount), transaction.currency)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                
                {transactions.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No transactions found
                  </div>
                )}
              </div>
            )
          ) : (
            <div className="text-center py-8 text-gray-500">
              Select an account to view transactions
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BankingDashboard;