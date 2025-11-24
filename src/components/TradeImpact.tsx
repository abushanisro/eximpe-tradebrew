import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Target, AlertCircle, AlertTriangle, CheckCircle, Clock, TrendingUp, TrendingDown, Activity } from "lucide-react";
import { RealTimeDataService, type TradeDevelopment } from "@/services/realTimeMarket";

const sectors = {
  highRisk: [
    "Textiles & Apparel",
    "Gems & Jewelry",
    "Leather Products",
    "Marine Products",
    "Handicrafts",
  ],
  moderateImpact: [
    "Engineering Goods",
    "Auto Components",
    "Chemicals (non-pharma)",
    "Food Products",
    "Home Textiles",
  ],
  resilient: [
    "Pharmaceuticals",
    "IT Services",
    "Electronics",
    "Spices",
    "Tea & Coffee",
  ],
};

const recommendations = [
  "Immediate: Diversify to EU, Middle East, and ASEAN markets for affected products",
  "Currency: Hedge USD exposure for Q3-Q4 shipments, monitor RBI intervention levels",
  "Finance: Lock export credit rates before potential Fed policy shifts",
  "Compliance: Review GST benefits for domestic sales as export diversion increases",
];

const TradeImpact = () => {
  const [developments, setDevelopments] = useState<TradeDevelopment[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>('');

  useEffect(() => {
    // Initial load
    loadDevelopments();
    
    // Real-time subscription
    const unsubscribe = RealTimeDataService.subscribe('developments', (data) => {
      setDevelopments(data);
      setIsLive(true);
      setLastUpdate(new Date().toISOString());
    });

    return unsubscribe;
  }, []);

  const loadDevelopments = async () => {
    try {
      const data = await RealTimeDataService.getTradeDevelopments();
      setDevelopments(data);
      setLastUpdate(new Date().toISOString());
    } catch (error) {
      console.error('Failed to load trade developments:', error);
    }
  };

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case 'positive': return <CheckCircle className="w-5 h-5 text-emerald-600" />;
      case 'negative': return <AlertCircle className="w-5 h-5 text-red-600" />;
      default: return <AlertTriangle className="w-5 h-5 text-amber-600" />;
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'positive': return 'border-l-emerald-500 bg-emerald-50';
      case 'negative': return 'border-l-red-500 bg-red-50';
      default: return 'border-l-amber-500 bg-amber-50';
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Target className="w-5 h-5 text-primary" />
            </div>
            <CardTitle className="text-xl">Yesterday's Key Trade Developments</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
            <span className="text-xs text-muted-foreground font-medium">
              {isLive ? 'LIVE' : 'OFFLINE'}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* High Risk */}
          <div className="p-4 rounded-lg bg-red-50 border border-red-200">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <h4 className="font-semibold text-red-900">High Risk Sectors</h4>
            </div>
            <ul className="space-y-2">
              {sectors.highRisk.map((sector, index) => (
                <li key={index} className="text-sm text-red-700 flex items-start">
                  <span className="mr-2">•</span>
                  <span>{sector}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Moderate Impact */}
          <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <h4 className="font-semibold text-amber-900">Moderate Impact</h4>
            </div>
            <ul className="space-y-2">
              {sectors.moderateImpact.map((sector, index) => (
                <li key={index} className="text-sm text-amber-700 flex items-start">
                  <span className="mr-2">•</span>
                  <span>{sector}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Resilient Sectors */}
          <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
              <h4 className="font-semibold text-emerald-900">Resilient Sectors</h4>
            </div>
            <ul className="space-y-2">
              {sectors.resilient.map((sector, index) => (
                <li key={index} className="text-sm text-emerald-700 flex items-start">
                  <span className="mr-2">•</span>
                  <span>{sector}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Strategic Recommendations */}
        <div className="p-5 rounded-lg bg-primary/5 border-l-4 border-primary">
          <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <span className="text-xl"></span>
            Strategic Recommendations
          </h4>
          <ul className="space-y-2">
            {recommendations.map((rec, index) => (
              <li key={index} className="text-sm text-muted-foreground flex items-start">
                <span className="text-primary mr-2 font-bold">•</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default TradeImpact;
