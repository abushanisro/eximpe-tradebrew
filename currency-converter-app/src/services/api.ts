export interface CurrencyRate {
  base: string;
  date: string;
  rates: Record<string, number>;
  success: boolean;
}

export class CurrencyAPI {
  private static readonly FIXER_API_KEY = '3f10fef6338bbc44260e25d77f62a567';
  private static readonly BASE_URL = 'http://data.fixer.io/api';

  static async getLatestRates(base = 'USD'): Promise<CurrencyRate> {
    try {
      const response = await fetch(
        `${this.BASE_URL}/latest?access_key=${this.FIXER_API_KEY}&base=${base}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error?.info || 'API request failed');
      }

      return {
        base: data.base,
        date: data.date,
        rates: data.rates,
        success: data.success
      };
    } catch (error) {
      console.error('Error fetching currency rates:', error);
      throw error;
    }
  }

  static async convertCurrency(
    amount: number,
    from: string,
    to: string
  ): Promise<{ result: number; rate: number }> {
    try {
      const response = await fetch(
        `${this.BASE_URL}/convert?access_key=${this.FIXER_API_KEY}&from=${from}&to=${to}&amount=${amount}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error?.info || 'Conversion failed');
      }

      return {
        result: data.result,
        rate: data.info.rate
      };
    } catch (error) {
      console.error('Error converting currency:', error);
      throw error;
    }
  }

  static async getSupportedCurrencies(): Promise<Record<string, string>> {
    try {
      const response = await fetch(
        `${this.BASE_URL}/symbols?access_key=${this.FIXER_API_KEY}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error?.info || 'Failed to fetch symbols');
      }

      return data.symbols;
    } catch (error) {
      console.error('Error fetching supported currencies:', error);
      throw error;
    }
  }
}