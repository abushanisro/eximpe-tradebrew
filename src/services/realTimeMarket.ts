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

export interface RegulatoryUpdate {
  id: string;
  title: string;
  description: string;
  authority: string;
  category: 'trade' | 'banking' | 'customs' | 'tax' | 'forex' | 'compliance';
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: 'active' | 'proposed' | 'under_review' | 'implemented';
  effectiveDate: string;
  publishedDate: string;
  impactedSectors: string[];
  complianceDeadline?: string;
  penaltyAmount?: number;
  lastUpdated: string;
}

export interface PortStatus {
  portCode: string;
  portName: string;
  country: string;
  status: 'operational' | 'congested' | 'delayed' | 'closed';
  congestionLevel: number;
  averageWaitTime: number;
  totalShips: number;
  shipsWaiting: number;
  throughputToday: number;
  weatherConditions: string;
  lastUpdated: string;
}

export class RealTimeDataService {
  private static subscribers: Map<string, (data: any) => void> = new Map();

  // Market Data
  static async getIndianMarketData(): Promise<MarketData[]> {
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

    return mockData.map(item => ({
      ...item,
      price: item.price + (Math.random() - 0.5) * 20,
      change: item.change + (Math.random() - 0.5) * 10,
      timestamp: new Date().toISOString()
    }));
  }

  static async getEconomicIndicators(): Promise<EconomicIndicator[]> {
    return [
      {
        name: 'USD/INR',
        value: 84.37 + (Math.random() - 0.5) * 0.1,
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

  static async getTradeDevelopments(): Promise<TradeDevelopment[]> {
    const currentTime = new Date();
    
    return [
      {
        id: '1',
        title: 'US Tariff Impact - 50% Total Duties Now Active',
        summary: 'Additional 25% US tariffs on Indian goods took effect August 27, bringing total duties to 50%. $48.2B in exports at risk, particularly textiles, gems, leather goods. Markets react with Sensex -693 pts, Nifty below 24,600.',
        impact: 'negative',
        severity: 'high',
        category: 'Trade Policy',
        timestamp: new Date(currentTime.getTime() - 6 * 60 * 60 * 1000).toISOString(),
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
        timestamp: new Date(currentTime.getTime() - 8 * 60 * 60 * 1000).toISOString(),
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
        timestamp: new Date(currentTime.getTime() - 12 * 60 * 60 * 1000).toISOString(),
        affectedMarkets: ['ENERGY', 'OIL'],
        tradeValue: 66.71,
        currency: 'USD'
      }
    ];
  }

  static async getRegulatoryUpdates(): Promise<RegulatoryUpdate[]> {
    const currentTime = new Date();
    
    return [
      {
        id: 'reg-001',
        title: 'New Customs Duty Structure - Textiles & Apparel',
        description: 'CBIC introduces revised customs duty rates for textile imports. Basic customs duty increased from 10% to 15% for synthetic fabrics. Additional IGST of 12% applicable from December 1, 2024.',
        authority: 'CBIC (Central Board of Indirect Taxes and Customs)',
        category: 'customs',
        severity: 'high',
        status: 'active',
        effectiveDate: new Date(2024, 11, 1).toISOString(),
        publishedDate: new Date(currentTime.getTime() - 2 * 60 * 60 * 1000).toISOString(),
        impactedSectors: ['Textiles', 'Apparel', 'Fashion', 'Import-Export'],
        complianceDeadline: new Date(2024, 10, 25).toISOString(),
        penaltyAmount: 50000,
        lastUpdated: new Date().toISOString()
      },
      {
        id: 'reg-002',
        title: 'FEMA Amendment - Increased ECB Limits',
        description: 'RBI raises External Commercial Borrowing limits for startups from $3M to $10M. Simplified reporting requirements for borrowings under $5M. Auto route available for technology and healthcare sectors.',
        authority: 'RBI (Reserve Bank of India)',
        category: 'forex',
        severity: 'medium',
        status: 'implemented',
        effectiveDate: new Date(currentTime.getTime() - 24 * 60 * 60 * 1000).toISOString(),
        publishedDate: new Date(currentTime.getTime() - 48 * 60 * 60 * 1000).toISOString(),
        impactedSectors: ['Startups', 'Technology', 'Healthcare', 'Manufacturing'],
        lastUpdated: new Date().toISOString()
      }
    ];
  }

  static async getPortsStatus(): Promise<PortStatus[]> {
    return [
      {
        portCode: 'INMAA',
        portName: 'Jawaharlal Nehru Port (JNPT)',
        country: 'India',
        status: 'congested',
        congestionLevel: 7 + Math.floor(Math.random() * 2),
        averageWaitTime: 18.5 + (Math.random() - 0.5) * 2,
        totalShips: 45 + Math.floor(Math.random() * 10),
        shipsWaiting: 12 + Math.floor(Math.random() * 5),
        throughputToday: 8450 + Math.floor(Math.random() * 1000),
        weatherConditions: 'Clear, 28°C',
        lastUpdated: new Date().toISOString()
      },
      {
        portCode: 'INMAA1',
        portName: 'Mumbai Port',
        country: 'India',
        status: 'operational',
        congestionLevel: 4 + Math.floor(Math.random() * 2),
        averageWaitTime: 8.2 + (Math.random() - 0.5) * 2,
        totalShips: 32 + Math.floor(Math.random() * 8),
        shipsWaiting: 5 + Math.floor(Math.random() * 3),
        throughputToday: 5220 + Math.floor(Math.random() * 500),
        weatherConditions: 'Partly cloudy, 29°C',
        lastUpdated: new Date().toISOString()
      },
      {
        portCode: 'INCHE',
        portName: 'Chennai Port',
        country: 'India',
        status: 'operational',
        congestionLevel: 5 + Math.floor(Math.random() * 2),
        averageWaitTime: 12.1 + (Math.random() - 0.5) * 2,
        totalShips: 38 + Math.floor(Math.random() * 8),
        shipsWaiting: 8 + Math.floor(Math.random() * 4),
        throughputToday: 6780 + Math.floor(Math.random() * 600),
        weatherConditions: 'Hot, 32°C',
        lastUpdated: new Date().toISOString()
      }
    ];
  }

  // Real-time subscriptions
  static subscribe(key: string, callback: (data: any) => void): () => void {
    this.subscribers.set(key, callback);
    
    const interval = setInterval(async () => {
      try {
        let data;
        switch (key) {
          case 'markets':
            data = await this.getIndianMarketData();
            break;
          case 'indicators':
            data = await this.getEconomicIndicators();
            break;
          case 'developments':
            data = await this.getTradeDevelopments();
            break;
          case 'regulatory':
            data = await this.getRegulatoryUpdates();
            break;
          case 'ports':
            data = await this.getPortsStatus();
            break;
          default:
            return;
        }
        callback(data);
      } catch (error) {
        console.error(`Subscription update failed for ${key}:`, error);
      }
    }, 30000); // 30 seconds

    return () => {
      clearInterval(interval);
      this.subscribers.delete(key);
    };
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

  static getSeverityColor(severity: string): string {
    switch (severity) {
      case 'critical': return 'border-l-red-500 bg-red-50';
      case 'high': return 'border-l-orange-500 bg-orange-50';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50';
      case 'low': return 'border-l-blue-500 bg-blue-50';
      default: return 'border-l-gray-500 bg-gray-50';
    }
  }

  static getStatusColor(status: string): string {
    switch (status) {
      case 'operational': return 'text-green-600 bg-green-100';
      case 'congested': return 'text-yellow-600 bg-yellow-100';
      case 'delayed': return 'text-orange-600 bg-orange-100';
      case 'closed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  }
}