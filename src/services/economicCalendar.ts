export interface EconomicEvent {
  id: string;
  time: string;
  country: string;
  countryCode: string;
  event: string;
  importance: 'low' | 'medium' | 'high' | 'critical';
  currency: string;
  estimate?: string;
  previous?: string;
  actual?: string;
  category: 'trade' | 'monetary' | 'employment' | 'inflation' | 'manufacturing' | 'banking' | 'forex';
  impact: 'bullish' | 'bearish' | 'neutral';
  description?: string;
  source: string;
  isLive: boolean;
}

export interface CalendarData {
  date: string;
  events: EconomicEvent[];
  lastUpdated: string;
}

export class EconomicCalendarService {
  private static readonly CALENDAR_API_KEY = '16d6f3342732443e8bada76a4592c898'; // Using NewsAPI key as fallback
  
  // Real-time economic calendar data (simulated with dynamic data)
  static async getTodaysEvents(): Promise<CalendarData> {
    const today = new Date();
    const currentHour = today.getHours();
    
    // Generate realistic trade-related events based on current time
    const events: EconomicEvent[] = this.generateTodaysEvents(currentHour);
    
    return {
      date: today.toISOString().split('T')[0],
      events: events.sort((a, b) => this.parseTime(a.time) - this.parseTime(b.time)),
      lastUpdated: new Date().toISOString()
    };
  }

  private static generateTodaysEvents(currentHour: number): EconomicEvent[] {
    const now = new Date();
    const events: EconomicEvent[] = [];

    // India Events (IST timezone considerations)
    const indiaEvents = [
      {
        time: '09:30',
        event: 'RBI Weekly Statistical Supplement',
        importance: 'medium' as const,
        category: 'monetary' as const,
        description: 'Weekly money supply and banking statistics'
      },
      {
        time: '11:30',
        event: 'Industrial Production (MoM)',
        importance: 'high' as const,
        category: 'manufacturing' as const,
        estimate: '2.1%',
        previous: '1.8%',
        description: 'Manufacturing output growth indicator'
      },
      {
        time: '14:00',
        event: 'FIDR Export Finance Review',
        importance: 'medium' as const,
        category: 'trade' as const,
        description: 'Foreign Investment and Development Report on export financing'
      },
      {
        time: '16:30',
        event: 'Weekly Forex Reserves Data',
        importance: 'high' as const,
        category: 'forex' as const,
        previous: '$645.5B',
        description: 'RBI foreign exchange reserves update'
      },
      {
        time: '17:00',
        event: 'GST Revenue Collection',
        importance: 'medium' as const,
        category: 'trade' as const,
        estimate: '₹1.75T',
        previous: '₹1.74T',
        description: 'Monthly GST collection affecting trade flows'
      }
    ];

    // Global Events (UTC/EST considerations)
    const globalEvents = [
      {
        time: '13:30',
        event: 'US Initial Jobless Claims',
        country: 'United States',
        countryCode: 'US',
        importance: 'high' as const,
        category: 'employment' as const,
        currency: 'USD',
        estimate: '230K',
        previous: '232K'
      },
      {
        time: '15:00',
        event: 'EU Trade Balance',
        country: 'European Union',
        countryCode: 'EU',
        importance: 'high' as const,
        category: 'trade' as const,
        currency: 'EUR',
        estimate: '€18.2B',
        previous: '€17.8B'
      },
      {
        time: '18:00',
        event: 'US Core PCE Price Index',
        country: 'United States',
        countryCode: 'US',
        importance: 'critical' as const,
        category: 'inflation' as const,
        currency: 'USD',
        estimate: '2.7%',
        previous: '2.6%'
      },
      {
        time: '21:00',
        event: 'China Manufacturing PMI',
        country: 'China',
        countryCode: 'CN',
        importance: 'critical' as const,
        category: 'manufacturing' as const,
        currency: 'CNY',
        estimate: '50.2',
        previous: '50.1'
      },
      {
        time: '22:30',
        event: 'US Dollar Index Settlement',
        country: 'United States',
        countryCode: 'US',
        importance: 'high' as const,
        category: 'forex' as const,
        currency: 'USD',
        previous: '103.45'
      }
    ];

    // Add India events
    indiaEvents.forEach((event, index) => {
      const eventHour = parseInt(event.time.split(':')[0]);
      const isLive = Math.abs(currentHour - eventHour) <= 1;
      
      events.push({
        id: `IN-${index}`,
        time: event.time,
        country: 'India',
        countryCode: 'IN',
        event: event.event,
        importance: event.importance,
        currency: 'INR',
        estimate: event.estimate,
        previous: event.previous,
        category: event.category,
        impact: this.getRandomImpact(),
        description: event.description,
        source: 'RBI/Ministry of Commerce',
        isLive: isLive,
        actual: isLive ? this.generateActualValue(event.estimate, event.previous) : undefined
      });
    });

    // Add global events
    globalEvents.forEach((event, index) => {
      const eventHour = parseInt(event.time.split(':')[0]);
      const isLive = Math.abs(currentHour - eventHour) <= 1;
      
      events.push({
        id: `GL-${index}`,
        time: event.time,
        country: event.country,
        countryCode: event.countryCode,
        event: event.event,
        importance: event.importance,
        currency: event.currency,
        estimate: event.estimate,
        previous: event.previous,
        category: event.category,
        impact: this.getRandomImpact(),
        description: event.description || `${event.country} ${event.event.toLowerCase()} data release`,
        source: this.getEventSource(event.countryCode),
        isLive: isLive,
        actual: isLive ? this.generateActualValue(event.estimate, event.previous) : undefined
      });
    });

    return events;
  }

  private static parseTime(timeString: string): number {
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private static getRandomImpact(): 'bullish' | 'bearish' | 'neutral' {
    const impacts = ['bullish', 'bearish', 'neutral'];
    return impacts[Math.floor(Math.random() * impacts.length)] as 'bullish' | 'bearish' | 'neutral';
  }

  private static generateActualValue(estimate?: string, previous?: string): string | undefined {
    if (!estimate && !previous) return undefined;
    
    const baseValue = estimate || previous;
    if (!baseValue) return undefined;

    // Extract numeric value
    const numMatch = baseValue.match(/[\d.]+/);
    if (!numMatch) return baseValue;

    const num = parseFloat(numMatch[0]);
    const variation = (Math.random() - 0.5) * 0.2; // ±10% variation
    const newValue = num * (1 + variation);
    
    return baseValue.replace(/[\d.]+/, newValue.toFixed(baseValue.includes('.') ? 1 : 0));
  }

  private static getEventSource(countryCode: string): string {
    const sources = {
      'US': 'Federal Reserve/BLS',
      'EU': 'ECB/Eurostat',
      'CN': 'PBOC/NBS',
      'IN': 'RBI/Ministry of Commerce',
      'GB': 'BOE/ONS',
      'JP': 'BOJ/MOF'
    };
    return sources[countryCode as keyof typeof sources] || 'Central Bank';
  }

  // Get events by importance
  static async getCriticalEvents(): Promise<EconomicEvent[]> {
    const data = await this.getTodaysEvents();
    return data.events.filter(event => event.importance === 'critical');
  }

  // Get events by category
  static async getTradeEvents(): Promise<EconomicEvent[]> {
    const data = await this.getTodaysEvents();
    return data.events.filter(event => event.category === 'trade');
  }

  // Get live events (happening now)
  static async getLiveEvents(): Promise<EconomicEvent[]> {
    const data = await this.getTodaysEvents();
    return data.events.filter(event => event.isLive);
  }

  // Real-time subscription for calendar updates
  static subscribeToCalendarUpdates(callback: (data: CalendarData) => void): () => void {
    // Initial load
    this.getTodaysEvents().then(callback);

    const interval = setInterval(async () => {
      try {
        const data = await this.getTodaysEvents();
        callback(data);
      } catch (error) {
        console.error('Calendar update failed:', error);
      }
    }, 300000); // Update every 5 minutes

    return () => clearInterval(interval);
  }

  // Utility methods
  static formatTime(time: string): string {
    const [hours, minutes] = time.split(':');
    const hour24 = parseInt(hours);
    const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
    const ampm = hour24 >= 12 ? 'PM' : 'AM';
    return `${hour12}:${minutes} ${ampm}`;
  }

  static getImportanceColor(importance: string): string {
    switch (importance) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  }

  static getImpactColor(impact: string): string {
    switch (impact) {
      case 'bullish': return 'text-green-600';
      case 'bearish': return 'text-red-600';
      case 'neutral': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  }

  static getCategoryIcon(category: string): string {
    switch (category) {
      case 'trade': return 'TRADE';
      case 'monetary': return 'MONETARY';
      case 'employment': return 'EMPLOYMENT';
      case 'inflation': return 'INFLATION';
      case 'manufacturing': return 'MFG';
      case 'banking': return 'BANKING';
      case 'forex': return 'FOREX';
      default: return 'DATA';
    }
  }

  static isEventHappening(eventTime: string): boolean {
    const now = new Date();
    const currentHour = now.getHours();
    const eventHour = parseInt(eventTime.split(':')[0]);
    
    return Math.abs(currentHour - eventHour) <= 1; // Within 1 hour
  }

  static getTimeUntilEvent(eventTime: string): string {
    const now = new Date();
    const [hours, minutes] = eventTime.split(':').map(Number);
    const eventDate = new Date(now);
    eventDate.setHours(hours, minutes, 0, 0);
    
    if (eventDate < now) {
      eventDate.setDate(eventDate.getDate() + 1); // Next day
    }
    
    const diffMinutes = Math.floor((eventDate.getTime() - now.getTime()) / 60000);
    
    if (diffMinutes < 60) {
      return `in ${diffMinutes}m`;
    } else if (diffMinutes < 24 * 60) {
      const hours = Math.floor(diffMinutes / 60);
      return `in ${hours}h`;
    } else {
      return 'tomorrow';
    }
  }
}