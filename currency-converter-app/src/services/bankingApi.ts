export interface BankAccount {
  id: string;
  accountNumber: string;
  accountType: string;
  balance: number;
  currency: string;
  iban?: string;
  bic?: string;
}

export interface Transaction {
  id: string;
  accountId: string;
  amount: number;
  currency: string;
  description: string;
  date: string;
  type: 'credit' | 'debit';
  status: 'pending' | 'completed' | 'failed';
}

export interface ExchangeRate {
  fromCurrency: string;
  toCurrency: string;
  rate: number;
  timestamp: string;
}

export interface TransferRequest {
  fromAccountId: string;
  toAccountNumber: string;
  amount: number;
  currency: string;
  description?: string;
  toBIC?: string;
}

export class RaiffeisenBankingAPI {
  private static readonly BASE_URL = 'https://uat59-cons-pub-prod-api.openapi-test.merlinplatform.cloud';
  private static authToken: string | null = null;

  static setAuthToken(token: string) {
    this.authToken = token;
  }

  private static getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }

    return headers;
  }

  private static async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    try {
      const response = await fetch(`${this.BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          ...this.getHeaders(),
          ...options.headers,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Banking API request failed:', error);
      throw error;
    }
  }

  // Account Management
  static async getAccounts(): Promise<BankAccount[]> {
    return this.makeRequest<BankAccount[]>('/accounts');
  }

  static async getAccount(accountId: string): Promise<BankAccount> {
    return this.makeRequest<BankAccount>(`/accounts/${accountId}`);
  }

  static async getAccountBalance(accountId: string): Promise<{ balance: number; currency: string }> {
    return this.makeRequest<{ balance: number; currency: string }>(`/accounts/${accountId}/balance`);
  }

  // Transaction Management
  static async getTransactions(
    accountId: string,
    options?: {
      from?: string;
      to?: string;
      limit?: number;
      offset?: number;
    }
  ): Promise<Transaction[]> {
    const queryParams = new URLSearchParams();
    
    if (options?.from) queryParams.append('from', options.from);
    if (options?.to) queryParams.append('to', options.to);
    if (options?.limit) queryParams.append('limit', options.limit.toString());
    if (options?.offset) queryParams.append('offset', options.offset.toString());

    const query = queryParams.toString();
    const endpoint = `/accounts/${accountId}/transactions${query ? `?${query}` : ''}`;
    
    return this.makeRequest<Transaction[]>(endpoint);
  }

  static async getTransaction(accountId: string, transactionId: string): Promise<Transaction> {
    return this.makeRequest<Transaction>(`/accounts/${accountId}/transactions/${transactionId}`);
  }

  // Money Transfer
  static async initiateTransfer(transferData: TransferRequest): Promise<{ transactionId: string; status: string }> {
    return this.makeRequest<{ transactionId: string; status: string }>('/transfers', {
      method: 'POST',
      body: JSON.stringify(transferData),
    });
  }

  static async getTransferStatus(transactionId: string): Promise<{ status: string; details: any }> {
    return this.makeRequest<{ status: string; details: any }>(`/transfers/${transactionId}/status`);
  }

  // Exchange Rates
  static async getExchangeRates(baseCurrency?: string): Promise<ExchangeRate[]> {
    const endpoint = baseCurrency 
      ? `/exchange-rates?base=${baseCurrency}` 
      : '/exchange-rates';
    return this.makeRequest<ExchangeRate[]>(endpoint);
  }

  static async getExchangeRate(fromCurrency: string, toCurrency: string): Promise<ExchangeRate> {
    return this.makeRequest<ExchangeRate>(`/exchange-rates/${fromCurrency}/${toCurrency}`);
  }

  // Currency Exchange
  static async exchangeCurrency(
    accountId: string,
    fromCurrency: string,
    toCurrency: string,
    amount: number
  ): Promise<{ transactionId: string; exchangeRate: number; convertedAmount: number }> {
    return this.makeRequest<{ transactionId: string; exchangeRate: number; convertedAmount: number }>(
      '/currency-exchange',
      {
        method: 'POST',
        body: JSON.stringify({
          accountId,
          fromCurrency,
          toCurrency,
          amount,
        }),
      }
    );
  }

  // Authentication (placeholder - implementation depends on actual auth flow)
  static async authenticate(credentials: { username: string; password: string }): Promise<{ token: string }> {
    return this.makeRequest<{ token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  static async refreshToken(): Promise<{ token: string }> {
    return this.makeRequest<{ token: string }>('/auth/refresh', {
      method: 'POST',
    });
  }

  // Utility Methods
  static async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.makeRequest<{ status: string; timestamp: string }>('/health');
  }

  static async getApiInfo(): Promise<{ version: string; endpoints: string[] }> {
    return this.makeRequest<{ version: string; endpoints: string[] }>('/api/info');
  }
}