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
  currency?: string;
  documentUrl?: string;
  lastUpdated: string;
}

export interface PortData {
  portCode: string;
  portName: string;
  country: string;
  status: 'operational' | 'congested' | 'delayed' | 'closed';
  congestionLevel: number; // 1-10 scale
  averageWaitTime: number; // hours
  totalShips: number;
  shipsWaiting: number;
  throughputToday: number; // TEU
  weatherConditions: string;
  lastUpdated: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface LogisticsRoute {
  routeId: string;
  origin: string;
  destination: string;
  mode: 'sea' | 'air' | 'road' | 'rail';
  averageTransitTime: number; // days
  currentDelay: number; // days
  cost: number;
  currency: string;
  capacity: string;
  frequency: string;
  status: 'normal' | 'delayed' | 'disrupted' | 'suspended';
  lastUpdated: string;
}

export interface CustomsData {
  portCode: string;
  averageClearanceTime: number; // hours
  pendingDeclarations: number;
  processedToday: number;
  dutyCollected: number;
  currency: string;
  complianceRate: number; // percentage
  lastUpdated: string;
}

export class RegulatoryAPI {
  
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
        currency: 'INR',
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
      },
      {
        id: 'reg-003',
        title: 'GST Rate Revision - Digital Services',
        description: 'GST Council approves 18% GST on digital platform services previously taxed at 12%. Includes e-commerce marketplaces, digital advertising, and SaaS providers. Effective from January 1, 2025.',
        authority: 'GST Council',
        category: 'tax',
        severity: 'critical',
        status: 'proposed',
        effectiveDate: new Date(2025, 0, 1).toISOString(),
        publishedDate: new Date(currentTime.getTime() - 6 * 60 * 60 * 1000).toISOString(),
        impactedSectors: ['Digital Services', 'E-commerce', 'SaaS', 'Advertising'],
        complianceDeadline: new Date(2024, 11, 15).toISOString(),
        lastUpdated: new Date().toISOString()
      },
      {
        id: 'reg-004',
        title: 'Banking Compliance - Enhanced KYC Norms',
        description: 'RBI mandates additional KYC verification for high-value transactions above ₹20 lakh. Real-time transaction monitoring and suspicious activity reporting within 24 hours mandatory.',
        authority: 'RBI (Reserve Bank of India)',
        category: 'banking',
        severity: 'high',
        status: 'under_review',
        effectiveDate: new Date(2024, 11, 15).toISOString(),
        publishedDate: new Date(currentTime.getTime() - 12 * 60 * 60 * 1000).toISOString(),
        impactedSectors: ['Banking', 'NBFCs', 'Fintech', 'Payment Services'],
        complianceDeadline: new Date(2024, 10, 30).toISOString(),
        penaltyAmount: 1000000,
        currency: 'INR',
        lastUpdated: new Date().toISOString()
      },
      {
        id: 'reg-005',
        title: 'Trade Facilitation - Single Window Clearance Expansion',
        description: 'Government expands single window clearance to 15 additional ports. Integrated customs, port health, and plant quarantine approvals. Target: 24-hour clearance for 80% of consignments.',
        authority: 'CBIC & Ministry of Ports',
        category: 'trade',
        severity: 'medium',
        status: 'implemented',
        effectiveDate: new Date(currentTime.getTime() - 72 * 60 * 60 * 1000).toISOString(),
        publishedDate: new Date(currentTime.getTime() - 96 * 60 * 60 * 1000).toISOString(),
        impactedSectors: ['Import-Export', 'Logistics', 'Maritime', 'Agriculture'],
        lastUpdated: new Date().toISOString()
      }
    ];
  }

  static async getPortsData(): Promise<PortData[]> {
    return [
      {
        portCode: 'INMAA',
        portName: 'Jawaharlal Nehru Port (JNPT)',
        country: 'India',
        status: 'congested',
        congestionLevel: 7,
        averageWaitTime: 18.5,
        totalShips: 45,
        shipsWaiting: 12,
        throughputToday: 8450,
        weatherConditions: 'Clear, 28°C',
        coordinates: { lat: 18.9647, lng: 72.9491 },
        lastUpdated: new Date().toISOString()
      },
      {
        portCode: 'INMAA1',
        portName: 'Mumbai Port',
        country: 'India',
        status: 'operational',
        congestionLevel: 4,
        averageWaitTime: 8.2,
        totalShips: 32,
        shipsWaiting: 5,
        throughputToday: 5220,
        weatherConditions: 'Partly cloudy, 29°C',
        coordinates: { lat: 18.9220, lng: 72.8347 },
        lastUpdated: new Date().toISOString()
      },
      {
        portCode: 'INCHE',
        portName: 'Chennai Port',
        country: 'India',
        status: 'operational',
        congestionLevel: 5,
        averageWaitTime: 12.1,
        totalShips: 38,
        shipsWaiting: 8,
        throughputToday: 6780,
        weatherConditions: 'Hot, 32°C',
        coordinates: { lat: 13.0827, lng: 80.3001 },
        lastUpdated: new Date().toISOString()
      },
      {
        portCode: 'INCCU',
        portName: 'Kolkata Port',
        country: 'India',
        status: 'delayed',
        congestionLevel: 8,
        averageWaitTime: 24.3,
        totalShips: 28,
        shipsWaiting: 15,
        throughputToday: 3850,
        weatherConditions: 'Humid, 30°C',
        coordinates: { lat: 22.5726, lng: 88.3639 },
        lastUpdated: new Date().toISOString()
      },
      {
        portCode: 'INKOC',
        portName: 'Kochi Port',
        country: 'India',
        status: 'operational',
        congestionLevel: 3,
        averageWaitTime: 6.8,
        totalShips: 22,
        shipsWaiting: 3,
        throughputToday: 4120,
        weatherConditions: 'Tropical, 31°C',
        coordinates: { lat: 9.9312, lng: 76.2673 },
        lastUpdated: new Date().toISOString()
      }
    ];
  }

  static async getLogisticsRoutes(): Promise<LogisticsRoute[]> {
    return [
      {
        routeId: 'sea-001',
        origin: 'Mumbai, India',
        destination: 'Hamburg, Germany',
        mode: 'sea',
        averageTransitTime: 18,
        currentDelay: 3,
        cost: 1250,
        currency: 'USD',
        capacity: '20ft/40ft containers',
        frequency: 'Weekly',
        status: 'delayed',
        lastUpdated: new Date().toISOString()
      },
      {
        routeId: 'sea-002',
        origin: 'Chennai, India',
        destination: 'Singapore',
        mode: 'sea',
        averageTransitTime: 4,
        currentDelay: 0,
        cost: 380,
        currency: 'USD',
        capacity: '20ft/40ft containers',
        frequency: 'Daily',
        status: 'normal',
        lastUpdated: new Date().toISOString()
      },
      {
        routeId: 'air-001',
        origin: 'Delhi, India',
        destination: 'Dubai, UAE',
        mode: 'air',
        averageTransitTime: 0.25,
        currentDelay: 0.1,
        cost: 4500,
        currency: 'USD',
        capacity: '50kg packages',
        frequency: 'Multiple daily',
        status: 'normal',
        lastUpdated: new Date().toISOString()
      },
      {
        routeId: 'sea-003',
        origin: 'JNPT, India',
        destination: 'Los Angeles, USA',
        mode: 'sea',
        averageTransitTime: 21,
        currentDelay: 5,
        cost: 1680,
        currency: 'USD',
        capacity: '20ft/40ft containers',
        frequency: 'Bi-weekly',
        status: 'disrupted',
        lastUpdated: new Date().toISOString()
      }
    ];
  }

  static async getCustomsData(): Promise<CustomsData[]> {
    return [
      {
        portCode: 'INMAA',
        averageClearanceTime: 14.2,
        pendingDeclarations: 2840,
        processedToday: 1250,
        dutyCollected: 45600000,
        currency: 'INR',
        complianceRate: 92.5,
        lastUpdated: new Date().toISOString()
      },
      {
        portCode: 'INCHE',
        averageClearanceTime: 11.8,
        pendingDeclarations: 1920,
        processedToday: 980,
        dutyCollected: 28400000,
        currency: 'INR',
        complianceRate: 94.2,
        lastUpdated: new Date().toISOString()
      },
      {
        portCode: 'INCCU',
        averageClearanceTime: 22.5,
        pendingDeclarations: 3150,
        processedToday: 750,
        dutyCollected: 18900000,
        currency: 'INR',
        complianceRate: 88.7,
        lastUpdated: new Date().toISOString()
      }
    ];
  }

  // Real-time subscription for regulatory updates
  static subscribeToRegulatoryUpdates(callback: (data: any) => void): () => void {
    const interval = setInterval(async () => {
      try {
        const [regulatory, ports, logistics, customs] = await Promise.all([
          this.getRegulatoryUpdates(),
          this.getPortsData(),
          this.getLogisticsRoutes(),
          this.getCustomsData()
        ]);

        callback({
          regulatory,
          ports,
          logistics,
          customs,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('Regulatory data update failed:', error);
      }
    }, 45000); // Update every 45 seconds

    return () => clearInterval(interval);
  }

  // Utility methods
  static getSeverityColor(severity: string): string {
    switch (severity) {
      case 'critical': return 'border-red-600 bg-red-50';
      case 'high': return 'border-orange-500 bg-orange-50';
      case 'medium': return 'border-yellow-500 bg-yellow-50';
      case 'low': return 'border-blue-500 bg-blue-50';
      default: return 'border-gray-500 bg-gray-50';
    }
  }

  static getStatusColor(status: string): string {
    switch (status) {
      case 'active': return 'text-red-600 bg-red-100';
      case 'proposed': return 'text-yellow-600 bg-yellow-100';
      case 'under_review': return 'text-blue-600 bg-blue-100';
      case 'implemented': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  }

  static getPortStatusColor(status: string): string {
    switch (status) {
      case 'operational': return 'text-green-600 bg-green-100';
      case 'congested': return 'text-yellow-600 bg-yellow-100';
      case 'delayed': return 'text-orange-600 bg-orange-100';
      case 'closed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  }

  static formatCurrency(amount: number, currency: string): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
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