import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Calendar, 
  RefreshCw, 
  Clock, 
  TrendingUp, 
  TrendingDown, 
  Activity,
  AlertCircle,
  ExternalLink
} from "lucide-react";
import { EconomicCalendarService, type CalendarData, type EconomicEvent } from "@/services/economicCalendar";

const TodaysCalendar = () => {
  const [calendarData, setCalendarData] = useState<CalendarData | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>('');

  useEffect(() => {
    // Initial load
    loadCalendarData();
    
    // Real-time subscription - update every 5 minutes
    const unsubscribe = EconomicCalendarService.subscribeToCalendarUpdates((data) => {
      setCalendarData(data);
      setIsLive(true);
      setLastUpdate(new Date().toISOString());
    });

    return unsubscribe;
  }, []);

  const loadCalendarData = async () => {
    setLoading(true);
    try {
      const data = await EconomicCalendarService.getTodaysEvents();
      setCalendarData(data);
      setLastUpdate(new Date().toISOString());
    } catch (error) {
      console.error('Failed to load calendar data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredEvents = (): EconomicEvent[] => {
    if (!calendarData) return [];
    
    if (selectedCategory === 'all') return calendarData.events;
    if (selectedCategory === 'live') return calendarData.events.filter(event => event.isLive);
    if (selectedCategory === 'critical') return calendarData.events.filter(event => event.importance === 'critical');
    return calendarData.events.filter(event => event.category === selectedCategory);
  };

  const getIndiaEvents = (): EconomicEvent[] => {
    return getFilteredEvents().filter(event => event.countryCode === 'IN');
  };

  const getGlobalEvents = (): EconomicEvent[] => {
    return getFilteredEvents().filter(event => event.countryCode !== 'IN');
  };

  const formatTimeAgo = (dateString: string): string => {
    const now = new Date();
    const updateTime = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - updateTime.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    return `${Math.floor(diffInMinutes / 60)}h ago`;
  };

  const categories = [
    { id: 'all', name: 'All Events' },
    { id: 'live', name: 'Live Now' },
    { id: 'critical', name: 'Critical' },
    { id: 'trade', name: 'Trade' },
    { id: 'monetary', name: 'Monetary' },
    { id: 'forex', name: 'Forex' }
  ];

  return (
    <Card className="shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">Today's Trade Calendar</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                <span className="text-xs text-muted-foreground font-medium">
                  {isLive ? 'LIVE' : 'OFFLINE'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {lastUpdate && (
              <Badge variant="outline" className="text-xs">
                Updated {formatTimeAgo(lastUpdate)}
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={loadCalendarData}
              disabled={loading}
              className="h-8 px-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Category Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
              className="flex-shrink-0"
            >
              {category.name}
              {category.id === 'live' && calendarData && (
                <Badge variant="secondary" className="ml-2 text-xs">
                  {calendarData.events.filter(e => e.isLive).length}
                </Badge>
              )}
            </Button>
          ))}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center p-8">
            <div className="flex items-center gap-2 text-muted-foreground">
              <RefreshCw className="w-4 h-4 animate-spin" />
              Loading calendar data...
            </div>
          </div>
        )}

        {!loading && calendarData && (
          <>
            {/* India Events */}
            {getIndiaEvents().length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <h4 className="font-semibold text-foreground">India</h4>
                  <Badge variant="outline" className="text-xs">
                    {getIndiaEvents().length} events
                  </Badge>
                </div>
                <div className="space-y-2">
                  {getIndiaEvents().map((event) => (
                    <div
                      key={event.id}
                      className={`p-4 rounded-lg border-l-4 transition-all ${
                        event.isLive 
                          ? 'bg-green-50 border-l-green-500 shadow-md' 
                          : 'bg-muted/50 hover:bg-muted border-l-primary/20'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="text-sm font-bold text-primary">
                              {EconomicCalendarService.formatTime(event.time)}
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {EconomicCalendarService.getCategoryIcon(event.category)}
                            </Badge>
                            <Badge 
                              variant="secondary" 
                              className={`text-xs ${EconomicCalendarService.getImportanceColor(event.importance)}`}
                            >
                              {event.importance.toUpperCase()}
                            </Badge>
                            {event.isLive && (
                              <Badge variant="default" className="text-xs bg-green-600 animate-pulse">
                                LIVE
                              </Badge>
                            )}
                          </div>
                          
                          <h5 className="font-semibold text-foreground mb-1">{event.event}</h5>
                          
                          {event.description && (
                            <p className="text-xs text-muted-foreground mb-2">{event.description}</p>
                          )}
                          
                          <div className="flex items-center gap-4 text-xs">
                            {event.estimate && (
                              <div>
                                <span className="text-muted-foreground">Est:</span>
                                <span className="font-medium ml-1">{event.estimate}</span>
                              </div>
                            )}
                            {event.previous && (
                              <div>
                                <span className="text-muted-foreground">Prev:</span>
                                <span className="font-medium ml-1">{event.previous}</span>
                              </div>
                            )}
                            {event.actual && (
                              <div>
                                <span className="text-muted-foreground">Actual:</span>
                                <span className={`font-bold ml-1 ${EconomicCalendarService.getImpactColor(event.impact)}`}>
                                  {event.actual}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="text-right">
                          {event.isLive ? (
                            <div className="flex items-center gap-1 text-xs text-green-600">
                              <Activity className="w-3 h-3" />
                              <span>Happening</span>
                            </div>
                          ) : (
                            <div className="text-xs text-muted-foreground">
                              {EconomicCalendarService.getTimeUntilEvent(event.time)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Global Events */}
            {getGlobalEvents().length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <h4 className="font-semibold text-foreground">Global</h4>
                  <Badge variant="outline" className="text-xs">
                    {getGlobalEvents().length} events
                  </Badge>
                </div>
                <div className="space-y-2">
                  {getGlobalEvents().map((event) => (
                    <div
                      key={event.id}
                      className={`p-4 rounded-lg border-l-4 transition-all ${
                        event.isLive 
                          ? 'bg-blue-50 border-l-blue-500 shadow-md' 
                          : 'bg-muted/50 hover:bg-muted border-l-primary/20'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="text-sm font-bold text-primary">
                              {EconomicCalendarService.formatTime(event.time)}
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {event.countryCode}
                            </span>
                            <Badge variant="outline" className="text-xs">
                              {EconomicCalendarService.getCategoryIcon(event.category)}
                            </Badge>
                            <Badge 
                              variant="secondary" 
                              className={`text-xs ${EconomicCalendarService.getImportanceColor(event.importance)}`}
                            >
                              {event.importance.toUpperCase()}
                            </Badge>
                            {event.isLive && (
                              <Badge variant="default" className="text-xs bg-blue-600 animate-pulse">
                                LIVE
                              </Badge>
                            )}
                          </div>
                          
                          <h5 className="font-semibold text-foreground mb-1">{event.event}</h5>
                          <div className="text-xs text-muted-foreground mb-2">
                            {event.country} • {event.currency}
                          </div>
                          
                          <div className="flex items-center gap-4 text-xs">
                            {event.estimate && (
                              <div>
                                <span className="text-muted-foreground">Est:</span>
                                <span className="font-medium ml-1">{event.estimate}</span>
                              </div>
                            )}
                            {event.previous && (
                              <div>
                                <span className="text-muted-foreground">Prev:</span>
                                <span className="font-medium ml-1">{event.previous}</span>
                              </div>
                            )}
                            {event.actual && (
                              <div>
                                <span className="text-muted-foreground">Actual:</span>
                                <span className={`font-bold ml-1 ${EconomicCalendarService.getImpactColor(event.impact)}`}>
                                  {event.actual}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="text-right">
                          {event.isLive ? (
                            <div className="flex items-center gap-1 text-xs text-blue-600">
                              <Activity className="w-3 h-3" />
                              <span>Live</span>
                            </div>
                          ) : (
                            <div className="text-xs text-muted-foreground">
                              {EconomicCalendarService.getTimeUntilEvent(event.time)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Summary Stats */}
            <div className="pt-4 border-t">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="text-center p-2 bg-green-50 rounded-lg">
                  <div className="text-lg font-bold text-green-600">
                    {calendarData.events.filter(e => e.isLive).length}
                  </div>
                  <div className="text-xs text-green-700">Live Events</div>
                </div>
                <div className="text-center p-2 bg-red-50 rounded-lg">
                  <div className="text-lg font-bold text-red-600">
                    {calendarData.events.filter(e => e.importance === 'critical').length}
                  </div>
                  <div className="text-xs text-red-700">Critical</div>
                </div>
                <div className="text-center p-2 bg-blue-50 rounded-lg">
                  <div className="text-lg font-bold text-blue-600">
                    {calendarData.events.filter(e => e.category === 'trade').length}
                  </div>
                  <div className="text-xs text-blue-700">Trade Events</div>
                </div>
                <div className="text-center p-2 bg-purple-50 rounded-lg">
                  <div className="text-lg font-bold text-purple-600">
                    {calendarData.events.length}
                  </div>
                  <div className="text-xs text-purple-700">Total Events</div>
                </div>
              </div>
            </div>
          </>
        )}

        {!loading && calendarData && getFilteredEvents().length === 0 && (
          <div className="text-center p-8 text-muted-foreground">
            <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No events found for the selected filter.</p>
            <Button variant="outline" onClick={() => setSelectedCategory('all')} className="mt-3">
              Show All Events
            </Button>
          </div>
        )}

        {lastUpdate && (
          <div className="text-center text-xs text-muted-foreground pt-2">
            Calendar updates every 5 minutes • Last refresh: {new Date(lastUpdate).toLocaleTimeString()}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TodaysCalendar;