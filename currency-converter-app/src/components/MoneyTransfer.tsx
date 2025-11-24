import React, { useState, useEffect } from 'react';
import { RaiffeisenBankingAPI, type BankAccount, type TransferRequest } from '../services/bankingApi';

interface MoneyTransferProps {
  accounts: BankAccount[];
}

const MoneyTransfer: React.FC<MoneyTransferProps> = ({ accounts }) => {
  const [fromAccount, setFromAccount] = useState<string>('');
  const [toAccountNumber, setToAccountNumber] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [toBIC, setToBIC] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  useEffect(() => {
    if (accounts.length > 0 && !fromAccount) {
      setFromAccount(accounts[0].id);
    }
  }, [accounts]);

  const selectedAccount = accounts.find(acc => acc.id === fromAccount);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!fromAccount || !toAccountNumber || !amount) {
      setError('Please fill in all required fields');
      return;
    }

    if (isNaN(Number(amount)) || Number(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (selectedAccount && Number(amount) > selectedAccount.balance) {
      setError('Insufficient balance');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const transferData: TransferRequest = {
        fromAccountId: fromAccount,
        toAccountNumber,
        amount: Number(amount),
        currency: selectedAccount?.currency || 'EUR',
        description: description || 'Money Transfer',
        toBIC: toBIC || undefined
      };

      const result = await RaiffeisenBankingAPI.initiateTransfer(transferData);
      
      setSuccess(`Transfer initiated successfully! Transaction ID: ${result.transactionId}`);
      
      // Reset form
      setToAccountNumber('');
      setAmount('');
      setDescription('');
      setToBIC('');
      
    } catch (error) {
      setError('Transfer failed. Please try again.');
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

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-center mb-6">Money Transfer</h2>
      
      <form onSubmit={handleTransfer} className="space-y-4">
        {/* From Account */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            From Account
          </label>
          <select
            value={fromAccount}
            onChange={(e) => setFromAccount(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.accountNumber} - {formatCurrency(account.balance, account.currency)}
              </option>
            ))}
          </select>
          {selectedAccount && (
            <p className="text-sm text-gray-600 mt-1">
              Available: {formatCurrency(selectedAccount.balance, selectedAccount.currency)}
            </p>
          )}
        </div>

        {/* To Account Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            To Account Number / IBAN
          </label>
          <input
            type="text"
            value={toAccountNumber}
            onChange={(e) => setToAccountNumber(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter recipient account number or IBAN"
            required
          />
        </div>

        {/* BIC (optional) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            BIC (Optional for international transfers)
          </label>
          <input
            type="text"
            value={toBIC}
            onChange={(e) => setToBIC(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter BIC code"
          />
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount ({selectedAccount?.currency || 'EUR'})
          </label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter amount"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description (Optional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Transfer description"
            maxLength={140}
          />
          <p className="text-xs text-gray-500 mt-1">
            {description.length}/140 characters
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || accounts.length === 0}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {loading ? 'Processing...' : 'Send Transfer'}
        </button>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
            {success}
          </div>
        )}

        {/* Transfer Information */}
        <div className="bg-gray-50 border border-gray-200 rounded p-3">
          <h4 className="font-medium text-sm text-gray-800 mb-2">Transfer Summary</h4>
          <div className="space-y-1 text-sm text-gray-600">
            <p><strong>From:</strong> {selectedAccount?.accountNumber || 'Select account'}</p>
            <p><strong>To:</strong> {toAccountNumber || 'Enter recipient'}</p>
            <p><strong>Amount:</strong> {amount ? formatCurrency(Number(amount), selectedAccount?.currency || 'EUR') : 'Enter amount'}</p>
            <p><strong>Description:</strong> {description || 'Money Transfer'}</p>
          </div>
        </div>

        {/* Transfer Limits Info */}
        <div className="bg-blue-50 border border-blue-200 rounded p-3">
          <h4 className="font-medium text-sm text-blue-800 mb-1">Transfer Information</h4>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• Domestic transfers are usually processed instantly</li>
            <li>• International transfers may take 1-3 business days</li>
            <li>• Daily transfer limit applies</li>
            <li>• Additional verification may be required for large amounts</li>
          </ul>
        </div>
      </form>
    </div>
  );
};

export default MoneyTransfer;