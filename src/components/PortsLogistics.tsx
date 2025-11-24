import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Ship, AlertTriangle, Clock, Activity, Anchor, TrendingUp } from "lucide-react";
import { RealTimeDataService, type PortStatus } from "@/services/realTimeMarket";

const PortsLogistics = () => {
  const [ports, setPorts] = useState<PortStatus[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>('');

  useEffect(() => {
    // Initial load
    loadPorts();
    
    // Real-time subscription
    const unsubscribe = RealTimeDataService.subscribe('ports', (data) => {
      setPorts(data);
      setIsLive(true);
      setLastUpdate(new Date().toISOString());
    });

    return unsubscribe;
  }, []);

  const loadPorts = async () => {
    try {
      const data = await RealTimeDataService.getPortsStatus();
      setPorts(data);
      setLastUpdate(new Date().toISOString());
    } catch (error) {
      console.error('Failed to load ports data:', error);
    }
  };

  const getCongestionColor = (level: number): string => {
    if (level >= 8) return 'bg-red-500';
    if (level >= 6) return 'bg-orange-500';
    if (level >= 4) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'operational': return 'text-green-600 bg-green-100';
      case 'congested': return 'text-yellow-600 bg-yellow-100';
      case 'delayed': return 'text-orange-600 bg-orange-100';
      case 'closed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  return (
    <Card className="shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Ship className="w-5 h-5 text-primary" />
            </div>
            <CardTitle className="text-xl">Ports & Logistics</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
            <span className="text-xs text-muted-foreground font-medium">
              {isLive ? 'LIVE' : 'OFFLINE'}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-4">
          {ports.map((port) => (
            <div
              key={port.portCode}
              className="p-4 rounded-lg border border-border/50 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-foreground mb-1">{port.portName}</h4>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Anchor className="w-3 h-3" />
                    <span>{port.portCode} • {port.country}</span>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(port.status)}`}>
                  {port.status.toUpperCase()}
                </span>
              </div>

              {/* Congestion Level */}
              <div className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span>Congestion Level</span>
                  <span className="font-medium">{port.congestionLevel}/10</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${getCongestionColor(port.congestionLevel)}`}
                    style={{ width: `${port.congestionLevel * 10}%` }}
                  ></div>
                </div>
              </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
                <div className="text-center p-2 bg-muted/50 rounded-md">
                  <div className="text-xs text-muted-foreground">Total Ships</div>
                  <div className="text-sm font-bold">{port.totalShips}</div>
                </div>
                <div className="text-center p-2 bg-muted/50 rounded-md">
                  <div className="text-xs text-muted-foreground">Waiting</div>
                  <div className="text-sm font-bold text-orange-600">{port.shipsWaiting}</div>
                </div>
                <div className="text-center p-2 bg-muted/50 rounded-md">
                  <div className="text-xs text-muted-foreground">Wait Time</div>
                  <div className="text-sm font-bold text-blue-600">{port.averageWaitTime.toFixed(1)}h</div>
                </div>
                <div className="text-center p-2 bg-muted/50 rounded-md">
                  <div className="text-xs text-muted-foreground">Throughput</div>
                  <div className="text-sm font-bold text-green-600">{formatNumber(port.throughputToday)}</div>
                </div>
              </div>

              {/* Weather & Update */}
              <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                <div className="flex items-center gap-1">
                  <span>🌤️</span>
                  <span>{port.weatherConditions}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Activity className="w-3 h-3" />
                  <span>Updated {RealTimeDataService.getTimeAgo(port.lastUpdated)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Performance Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t">
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-lg font-bold text-green-600">
              {ports.filter(p => p.status === 'operational').length}
            </div>
            <div className="text-xs text-green-700">Operational</div>
          </div>
          <div className="text-center p-3 bg-yellow-50 rounded-lg">
            <div className="text-lg font-bold text-yellow-600">
              {ports.filter(p => p.status === 'congested').length}
            </div>
            <div className="text-xs text-yellow-700">Congested</div>
          </div>
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-lg font-bold text-blue-600">
              {ports.reduce((sum, p) => sum + p.totalShips, 0)}
            </div>
            <div className="text-xs text-blue-700">Total Ships</div>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <div className="text-lg font-bold text-purple-600">
              {RealTimeDataService.formatNumber(ports.reduce((sum, p) => sum + p.throughputToday, 0))}
            </div>
            <div className="text-xs text-purple-700">Daily TEU</div>
          </div>
        </div>

        {/* Shipping Alert */}
        <div className="mt-4 p-4 rounded-lg bg-amber-50 border border-amber-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-sm font-semibold text-amber-900 mb-1">Shipping Alert</div>
              <div className="text-sm text-amber-700">
                Red Sea diversions continue affecting Europe-bound cargo. Alternative routes via Cape of Good Hope add 10-14 days transit time.
                Current average delay: 12 days for EU destinations.
              </div>
            </div>
          </div>
        </div>

        {lastUpdate && (
          <div className="text-center text-xs text-muted-foreground pt-2">
            Last refresh: {new Date(lastUpdate).toLocaleTimeString()} • Updates every 30 seconds
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PortsLogistics;
