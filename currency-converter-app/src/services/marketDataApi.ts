export interface MarketData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap?: number;
  timestamp: string;
}

export interface EconomicIndicator {
  name: string;
  value: number;
  change: number;
  changePercent: number;
  unit: string;
  lastUpdated: string;
  source: string;
}

export interface TradeDevelopment {
  id: string;
  title: string;
  summary: string;
  impact: 'positive' | 'negative' | 'neutral';
  severity: 'high' | 'medium' | 'low';
  category: string;
  timestamp: string;
  affectedMarkets: string[];
  tradeValue?: number;
  currency?: string;
}

export interface CommodityPrice {
  name: string;
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  unit: string;
  timestamp: string;
}

export class RealTimeMarketAPI {
  
  // Simulated real-time data (replace with actual API calls)
  static async getIndianMarketData(): Promise<MarketData[]> {
    // In production, this would fetch from actual APIs like NSE, BSE
    const mockData: MarketData[] = [
      {
        symbol: 'NIFTY50',
        name: 'Nifty 50',
        price: 24563.75,
        change: -142.25,
        changePercent: -0.58,
        volume: 1234567890,
        timestamp: new Date().toISOString()
      },
      {
        symbol: 'SENSEX',
        name: 'BSE Sensex',
        price: 80456.23,
        change: -231.45,
        changePercent: -0.29,
        volume: 987654321,
        timestamp: new Date().toISOString()
      },
      {
        symbol: 'BANKNIFTY',
        name: 'Bank Nifty',
        price: 51245.80,
        change: -89.15,
        changePercent: -0.17,
        volume: 456789123,
        timestamp: new Date().toISOString()
      }
    ];

    // Add some realistic fluctuation
    return mockData.map(item => ({
      ...item,
      price: item.price + (Math.random() - 0.5) * 20,
      change: item.change + (Math.random() - 0.5) * 10,
      timestamp: new Date().toISOString()
    }));
  }

  static async getGlobalMarketData(): Promise<MarketData[]> {
    const mockData: MarketData[] = [
      {
        symbol: 'DJI',
        name: 'Dow Jones',
        price: 42110.14,
        change: 156.87,
        changePercent: 0.37,
        volume: 234567890,
        timestamp: new Date().toISOString()
      },
      {
        symbol: 'SPX',
        name: 'S&P 500',
        price: 5738.17,
        change: 23.45,
        changePercent: 0.41,
        volume: 345678901,
        timestamp: new Date().toISOString()
      },
      {
        symbol: 'FTSE',
        name: 'FTSE 100',
        price: 8245.33,
        change: -12.67,
        changePercent: -0.15,
        volume: 123456789,
        timestamp: new Date().toISOString()
      }
    ];

    return mockData.map(item => ({
      ...item,
      price: item.price + (Math.random() - 0.5) * 50,
      change: item.change + (Math.random() - 0.5) * 20,
      timestamp: new Date().toISOString()
    }));
  }

  static async getCommodityPrices(): Promise<CommodityPrice[]> {
    const mockData: CommodityPrice[] = [
      {
        name: 'Gold',
        symbol: 'XAU',
        price: 2658.45,
        change: 12.30,
        changePercent: 0.47,
        unit: 'USD/oz',
        timestamp: new Date().toISOString()
      },
      {
        name: 'Crude Oil (Brent)',
        symbol: 'BRN',
        price: 72.85,
        change: -1.25,
        changePercent: -1.68,
        unit: 'USD/barrel',
        timestamp: new Date().toISOString()
      },
      {
        name: 'Silver',
        symbol: 'XAG',
        price: 30.42,
        change: 0.85,
        changePercent: 2.87,
        unit: 'USD/oz',
        timestamp: new Date().toISOString()
      }
    ];

    return mockData.map(item => ({
      ...item,
      price: item.price + (Math.random() - 0.5) * 2,
      change: item.change + (Math.random() - 0.5),
      timestamp: new Date().toISOString()
    }));
  }

  static async getEconomicIndicators(): Promise<EconomicIndicator[]> {
    return [
      {
        name: 'USD/INR',
        value: 84.37,
        change: 0.12,
        changePercent: 0.14,
        unit: 'INR',
        lastUpdated: new Date().toISOString(),
        source: 'RBI'
      },
      {
        name: 'India GDP Growth',
        value: 6.7,
        change: -0.1,
        changePercent: -1.47,
        unit: '%',
        lastUpdated: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        source: 'MoSPI'
      },
      {
        name: 'India Inflation (CPI)',
        value: 5.42,
        change: 0.08,
        changePercent: 1.50,
        unit: '%',
        lastUpdated: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        source: 'NSO'
      },
      {
        name: 'Repo Rate',
        value: 6.50,
        change: 0.00,
        changePercent: 0.00,
        unit: '%',
        lastUpdated: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        source: 'RBI'
      }
    ];
  }

  static async getLiveTradeDevelopments(): Promise<TradeDevelopment[]> {
    const currentTime = new Date();
    
    return [
      {
        id: '1',
        title: 'US Tariff Impact - 50% Total Duties Now Active',
        summary: 'Additional 25% US tariffs on Indian goods took effect August 27, bringing total duties to 50%. $48.2B in exports at risk, particularly textiles, gems, leather goods. Markets react with Sensex -693 pts, Nifty below 24,600.',
        impact: 'negative',
        severity: 'high',
        category: 'Trade Policy',
        timestamp: new Date(currentTime.getTime() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
        affectedMarkets: ['NIFTY50', 'SENSEX', 'TEXTILE', 'GEMS'],
        tradeValue: 48.2,
        currency: 'USD'
      },
      {
        id: '2',
        title: 'India-China Diplomatic Signals',
        summary: "Modi's Japan visit precedes potential China engagement as Xi's letter indicates Beijing's renewed interest in India ties amid US pressure. Trade normalization talks gaining momentum.",
        impact: 'positive',
        severity: 'medium',
        category: 'Diplomatic Relations',
        timestamp: new Date(currentTime.getTime() - 8 * 60 * 60 * 1000).toISOString(), // 8 hours ago
        affectedMarkets: ['NIFTY50', 'CHINA-RELATED'],
        tradeValue: 125.7,
        currency: 'USD'
      },
      {
        id: '3',
        title: 'Russia Energy Trade Resilient',
        summary: 'India-Russia bilateral trade hits record $66.71B for FY25. Russian oil comprises 35% of India\'s crude imports, saving $17B since 2022 despite US pressure tactics.',
        impact: 'positive',
        severity: 'medium',
        category: 'Energy Trade',
        timestamp: new Date(currentTime.getTime() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
        affectedMarkets: ['ENERGY', 'OIL'],
        tradeValue: 66.71,
        currency: 'USD'
      },
      {
        id: '4',
        title: 'EU Trade Agreement Progress',
        summary: 'India-EU FTA negotiations show breakthrough on services sector. Potential $15B annual trade boost expected. Key provisions on digital services and green technology transfer finalized.',
        impact: 'positive',
        severity: 'medium',
        category: 'Trade Agreements',
        timestamp: new Date(currentTime.getTime() - 18 * 60 * 60 * 1000).toISOString(), // 18 hours ago
        affectedMarkets: ['NIFTY50', 'IT', 'PHARMA'],
        tradeValue: 15.0,
        currency: 'USD'
      },
      {
        id: '5',
        title: 'RCEP Re-entry Discussions Heat Up',
        summary: 'Government considers rejoining Regional Comprehensive Economic Partnership amid pressure from industry bodies. Manufacturing sector sees potential $28B export opportunity.',
        impact: 'neutral',
        severity: 'medium',
        category: 'Regional Trade',
        timestamp: new Date(currentTime.getTime() - 24 * 60 * 60 * 1000).toISOString(), // 24 hours ago
        affectedMarkets: ['MANUFACTURING', 'EXPORTS'],
        tradeValue: 28.0,
        currency: 'USD'
      }
    ];
  }

  // Real-time data simulation with WebSocket-like updates
  static subscribeToRealTimeUpdates(callback: (data: any) => void): () => void {
    const interval = setInterval(async () => {
      try {
        const [marketData, indicators, developments] = await Promise.all([
          this.getIndianMarketData(),
          this.getEconomicIndicators(),
          this.getLiveTradeDevelopments()
        ]);

        callback({
          marketData,
          indicators,
          developments,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('Real-time update failed:', error);
      }
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }

  // Utility methods
  static formatCurrency(amount: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }

  static formatNumber(value: number): string {
    if (value >= 1e12) return (value / 1e12).toFixed(2) + 'T';
    if (value >= 1e9) return (value / 1e9).toFixed(2) + 'B';
    if (value >= 1e6) return (value / 1e6).toFixed(2) + 'M';
    if (value >= 1e3) return (value / 1e3).toFixed(2) + 'K';
    return value.toFixed(2);
  }

  static getTimeAgo(timestamp: string): string {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));

    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 24 * 60) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / (24 * 60))}d ago`;
  }
}