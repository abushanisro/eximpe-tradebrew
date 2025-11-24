export interface NewsArticle {
  source: {
    id: string | null;
    name: string;
  };
  author: string | null;
  title: string;
  description: string;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string;
}

export interface NewsResponse {
  status: string;
  totalResults: number;
  articles: NewsArticle[];
}

export interface NewsSource {
  id: string;
  name: string;
  description: string;
  url: string;
  category: string;
  language: string;
  country: string;
}

export interface SourcesResponse {
  status: string;
  sources: NewsSource[];
}

export class NewsAPI {
  private static readonly API_KEY = '16d6f3342732443e8bada76a4592c898';
  private static readonly BASE_URL = 'https://newsapi.org/v2';

  private static async makeRequest<T>(endpoint: string): Promise<T> {
    try {
      const response = await fetch(`${this.BASE_URL}${endpoint}`, {
        headers: {
          'X-API-Key': this.API_KEY,
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.status !== 'ok') {
        throw new Error(data.message || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error('News API request failed:', error);
      throw error;
    }
  }

  // Get top headlines
  static async getTopHeadlines(options?: {
    country?: string;
    category?: string;
    sources?: string;
    q?: string;
    pageSize?: number;
    page?: number;
  }): Promise<NewsResponse> {
    const params = new URLSearchParams();
    
    if (options?.country) params.append('country', options.country);
    if (options?.category) params.append('category', options.category);
    if (options?.sources) params.append('sources', options.sources);
    if (options?.q) params.append('q', options.q);
    if (options?.pageSize) params.append('pageSize', options.pageSize.toString());
    if (options?.page) params.append('page', options.page.toString());

    const query = params.toString();
    const endpoint = `/top-headlines${query ? `?${query}` : ''}`;
    
    return this.makeRequest<NewsResponse>(endpoint);
  }

  // Get financial/business news specifically
  static async getFinancialNews(options?: {
    country?: string;
    pageSize?: number;
    page?: number;
  }): Promise<NewsResponse> {
    return this.getTopHeadlines({
      category: 'business',
      country: options?.country || 'us',
      pageSize: options?.pageSize || 20,
      page: options?.page || 1,
    });
  }

  // Search for specific news
  static async searchNews(query: string, options?: {
    searchIn?: 'title' | 'description' | 'content';
    sources?: string;
    domains?: string;
    excludeDomains?: string;
    from?: string;
    to?: string;
    language?: string;
    sortBy?: 'relevancy' | 'popularity' | 'publishedAt';
    pageSize?: number;
    page?: number;
  }): Promise<NewsResponse> {
    const params = new URLSearchParams();
    params.append('q', query);
    
    if (options?.searchIn) params.append('searchIn', options.searchIn);
    if (options?.sources) params.append('sources', options.sources);
    if (options?.domains) params.append('domains', options.domains);
    if (options?.excludeDomains) params.append('excludeDomains', options.excludeDomains);
    if (options?.from) params.append('from', options.from);
    if (options?.to) params.append('to', options.to);
    if (options?.language) params.append('language', options.language);
    if (options?.sortBy) params.append('sortBy', options.sortBy);
    if (options?.pageSize) params.append('pageSize', options.pageSize.toString());
    if (options?.page) params.append('page', options.page.toString());

    const queryString = params.toString();
    const endpoint = `/everything?${queryString}`;
    
    return this.makeRequest<NewsResponse>(endpoint);
  }

  // Get financial keywords news
  static async getCurrencyNews(): Promise<NewsResponse> {
    return this.searchNews('currency exchange OR forex OR USD OR EUR OR cryptocurrency', {
      sortBy: 'publishedAt',
      pageSize: 15,
      language: 'en'
    });
  }

  static async getBankingNews(): Promise<NewsResponse> {
    return this.searchNews('banking OR finance OR central bank OR interest rates', {
      sortBy: 'publishedAt',
      pageSize: 15,
      language: 'en'
    });
  }

  static async getMarketNews(): Promise<NewsResponse> {
    return this.searchNews('stock market OR trading OR investment OR economy', {
      sortBy: 'publishedAt',
      pageSize: 15,
      language: 'en'
    });
  }

  // Get news sources
  static async getSources(options?: {
    category?: string;
    language?: string;
    country?: string;
  }): Promise<SourcesResponse> {
    const params = new URLSearchParams();
    
    if (options?.category) params.append('category', options.category);
    if (options?.language) params.append('language', options.language);
    if (options?.country) params.append('country', options.country);

    const query = params.toString();
    const endpoint = `/sources${query ? `?${query}` : ''}`;
    
    return this.makeRequest<SourcesResponse>(endpoint);
  }

  // Get financial sources specifically
  static async getFinancialSources(): Promise<SourcesResponse> {
    return this.getSources({
      category: 'business',
      language: 'en'
    });
  }

  // Real-time news updates
  static subscribeToNewsUpdates(callback: (data: any) => void): () => void {
    const interval = setInterval(async () => {
      try {
        const [financial, currency, banking, markets] = await Promise.all([
          this.getFinancialNews(),
          this.getCurrencyNews(),
          this.getBankingNews(),
          this.getMarketNews()
        ]);

        callback({
          financial: financial.articles,
          currency: currency.articles,
          banking: banking.articles,
          markets: markets.articles,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('News update failed:', error);
      }
    }, 120000); // Update every 2 minutes

    return () => clearInterval(interval);
  }

  // Get breaking news alerts
  static async getBreakingNews(): Promise<NewsResponse> {
    return this.searchNews('breaking OR urgent OR alert', {
      sortBy: 'publishedAt',
      pageSize: 10,
      language: 'en'
    });
  }

  // Get trade-specific news
  static async getTradeNews(): Promise<NewsResponse> {
    return this.searchNews('international trade OR import export OR customs OR tariff', {
      sortBy: 'publishedAt',
      pageSize: 15,
      language: 'en'
    });
  }

  // Utility methods
  static formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  static getTimeAgo(dateString: string): string {
    const now = new Date();
    const publishDate = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - publishDate.getTime()) / (1000 * 60));

    if (diffInMinutes < 60) {
      return `${diffInMinutes} minutes ago`;
    } else if (diffInMinutes < 24 * 60) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours} hours ago`;
    } else {
      const days = Math.floor(diffInMinutes / (24 * 60));
      return `${days} days ago`;
    }
  }

  static truncateText(text: string, maxLength: number = 150): string {
    if (!text || text.length <= maxLength) return text || '';
    return text.substring(0, maxLength).trim() + '...';
  }
}