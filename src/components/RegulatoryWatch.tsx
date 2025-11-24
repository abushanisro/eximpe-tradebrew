import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Scale, AlertTriangle, Clock, Building, Activity } from "lucide-react";
import { RealTimeDataService, type RegulatoryUpdate } from "@/services/realTimeMarket";

const RegulatoryWatch = () => {
  const [updates, setUpdates] = useState<RegulatoryUpdate[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>('');

  useEffect(() => {
    // Initial load
    loadUpdates();
    
    // Real-time subscription
    const unsubscribe = RealTimeDataService.subscribe('regulatory', (data) => {
      setUpdates(data);
      setIsLive(true);
      setLastUpdate(new Date().toISOString());
    });

    return unsubscribe;
  }, []);

  const loadUpdates = async () => {
    try {
      const data = await RealTimeDataService.getRegulatoryUpdates();
      setUpdates(data);
      setLastUpdate(new Date().toISOString());
    } catch (error) {
      console.error('Failed to load regulatory updates:', error);
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'high': return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      case 'medium': return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'low': return <Building className="w-4 h-4 text-blue-600" />;
      default: return <Scale className="w-4 h-4 text-gray-600" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'secondary';
      case 'medium': return 'outline';
      case 'low': return 'default';
      default: return 'outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-red-600 bg-red-100';
      case 'proposed': return 'text-yellow-600 bg-yellow-100';
      case 'under_review': return 'text-blue-600 bg-blue-100';
      case 'implemented': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'trade': return '🌍';
      case 'banking': return '🏦';
      case 'customs': return '📦';
      case 'tax': return '💰';
      case 'forex': return '💱';
      case 'compliance': return '✅';
      default: return '📋';
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Scale className="w-5 h-5 text-primary" />
            </div>
            <CardTitle className="text-xl">Regulatory Watch</CardTitle>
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
        {updates.map((update) => (
          <div
            key={update.id}
            className={`p-4 rounded-lg border-l-4 ${RealTimeDataService.getSeverityColor(update.severity)} hover:shadow-md transition-all`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start gap-3">
                <span className="text-2xl">{getCategoryIcon(update.category)}</span>
                <div>
                  <h4 className="font-semibold text-foreground mb-1 flex items-center gap-2">
                    {update.title}
                    {getSeverityIcon(update.severity)}
                  </h4>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                    <Building className="w-3 h-3" />
                    <span>{update.authority}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-1 items-end">
                <Badge variant={getSeverityColor(update.severity) as any} className="text-xs">
                  {update.severity.toUpperCase()}
                </Badge>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(update.status)}`}>
                  {update.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed mb-3">{update.description}</p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div className="text-xs">
                <span className="text-muted-foreground">Effective Date:</span>
                <div className="font-semibold">{new Date(update.effectiveDate).toLocaleDateString()}</div>
              </div>
              {update.complianceDeadline && (
                <div className="text-xs">
                  <span className="text-muted-foreground">Compliance Deadline:</span>
                  <div className="font-semibold text-orange-600">{new Date(update.complianceDeadline).toLocaleDateString()}</div>
                </div>
              )}
            </div>

            {update.impactedSectors.length > 0 && (
              <div className="mb-2">
                <span className="text-xs text-muted-foreground">Impacted Sectors:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {update.impactedSectors.map((sector) => (
                    <Badge key={sector} variant="outline" className="text-xs">
                      {sector}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
              <div className="flex items-center gap-1">
                <Activity className="w-3 h-3" />
                <span>Updated {RealTimeDataService.getTimeAgo(update.lastUpdated)}</span>
              </div>
              {update.penaltyAmount && (
                <span className="font-semibold text-red-600">
                  Max Penalty: {RealTimeDataService.formatCurrency(update.penaltyAmount, 'INR')}
                </span>
              )}
            </div>
          </div>
        ))}

        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t">
          <div className="text-center p-3 bg-red-50 rounded-lg">
            <div className="text-lg font-bold text-red-600">
              {updates.filter(u => u.severity === 'critical').length}
            </div>
            <div className="text-xs text-red-700">Critical</div>
          </div>
          <div className="text-center p-3 bg-orange-50 rounded-lg">
            <div className="text-lg font-bold text-orange-600">
              {updates.filter(u => u.severity === 'high').length}
            </div>
            <div className="text-xs text-orange-700">High Priority</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-lg font-bold text-green-600">
              {updates.filter(u => u.status === 'active').length}
            </div>
            <div className="text-xs text-green-700">Active</div>
          </div>
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-lg font-bold text-blue-600">
              {updates.filter(u => u.complianceDeadline && new Date(u.complianceDeadline) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)).length}
            </div>
            <div className="text-xs text-blue-700">Due Soon</div>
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

export default RegulatoryWatch;
