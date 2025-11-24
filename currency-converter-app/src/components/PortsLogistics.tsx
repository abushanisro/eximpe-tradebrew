import React, { useState, useEffect } from 'react';
import { RegulatoryAPI, type PortData, type LogisticsRoute, type CustomsData } from '../services/regulatoryApi';

const PortsLogistics: React.FC = () => {
  const [ports, setPorts] = useState<PortData[]>([]);
  const [routes, setRoutes] = useState<LogisticsRoute[]>([]);
  const [customs, setCustoms] = useState<CustomsData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [selectedView, setSelectedView] = useState<'ports' | 'routes' | 'customs'>('ports');
  const [isLive, setIsLive] = useState<boolean>(false);

  useEffect(() => {
    loadLogisticsData();
    
    // Set up real-time updates
    const unsubscribe = RegulatoryAPI.subscribeToRegulatoryUpdates((data) => {
      setPorts(data.ports);
      setRoutes(data.logistics);
      setCustoms(data.customs);
      setLastUpdate(data.timestamp);
      setIsLive(true);
    });

    return unsubscribe;
  }, []);

  const loadLogisticsData = async () => {
    setLoading(true);
    try {
      const [portsData, routesData, customsData] = await Promise.all([
        RegulatoryAPI.getPortsData(),
        RegulatoryAPI.getLogisticsRoutes(),
        RegulatoryAPI.getCustomsData()
      ]);

      setPorts(portsData);
      setRoutes(routesData);
      setCustoms(customsData);
      setLastUpdate(new Date().toISOString());
    } catch (error) {
      console.error('Failed to load logistics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCongestionColor = (level: number): string => {
    if (level >= 8) return 'bg-red-500';
    if (level >= 6) return 'bg-orange-500';
    if (level >= 4) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getRouteStatusColor = (status: string): string => {
    switch (status) {
      case 'normal': return 'text-green-600 bg-green-100';
      case 'delayed': return 'text-yellow-600 bg-yellow-100';
      case 'disrupted': return 'text-orange-600 bg-orange-100';
      case 'suspended': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getModeIcon = (mode: string): string => {
    switch (mode) {
      case 'sea': return '🚢';
      case 'air': return '✈️';
      case 'road': return '🚛';
      case 'rail': return '🚂';
      default: return '📦';
    }
  };

  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-4 text-gray-600">Loading logistics data...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <span className="text-2xl">🚢</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Ports & Logistics</h1>
              <p className="text-gray-600">Real-time port operations and logistics tracking</p>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-3 h-3 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
              <span className="text-sm font-medium">{isLive ? 'LIVE' : 'OFFLINE'}</span>
            </div>
            <p className="text-xs text-gray-500">
              Last update: {lastUpdate ? new Date(lastUpdate).toLocaleTimeString() : 'Never'}
            </p>
          </div>
        </div>

        {/* View Selector */}
        <div className="flex gap-2">
          {[
            { key: 'ports', label: '🏭 Ports Status', icon: '🚢' },
            { key: 'routes', label: '🌐 Logistics Routes', icon: '📍' },
            { key: 'customs', label: '📋 Customs Data', icon: '✅' }
          ].map((view) => (
            <button
              key={view.key}
              onClick={() => setSelectedView(view.key as any)}
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                selectedView === view.key
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {view.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ports View */}
      {selectedView === 'ports' && (
        <div className="space-y-6">
          {/* Port Status Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ports.map((port) => (
              <div key={port.portCode} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{port.portName}</h3>
                    <p className="text-sm text-gray-600">{port.portCode} • {port.country}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${RegulatoryAPI.getPortStatusColor(port.status)}`}>
                    {port.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>

                {/* Congestion Level */}
                <div className="mb-4">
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

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="bg-gray-50 p-3 rounded-md">
                    <div className="text-gray-600">Total Ships</div>
                    <div className="text-xl font-bold text-gray-900">{port.totalShips}</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-md">
                    <div className="text-gray-600">Ships Waiting</div>
                    <div className="text-xl font-bold text-orange-600">{port.shipsWaiting}</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-md">
                    <div className="text-gray-600">Avg Wait Time</div>
                    <div className="text-xl font-bold text-blue-600">{port.averageWaitTime}h</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-md">
                    <div className="text-gray-600">Throughput Today</div>
                    <div className="text-xl font-bold text-green-600">{formatNumber(port.throughputToday)} TEU</div>
                  </div>
                </div>

                {/* Weather */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>🌤️</span>
                    <span>{port.weatherConditions}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Updated: {RegulatoryAPI.getTimeAgo(port.lastUpdated)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Port Performance Summary */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4">📊 Port Performance Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {ports.filter(p => p.status === 'operational').length}
                </div>
                <div className="text-sm text-green-700">Operational</div>
              </div>
              <div className="text-center p-3 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">
                  {ports.filter(p => p.status === 'congested').length}
                </div>
                <div className="text-sm text-yellow-700">Congested</div>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {ports.reduce((sum, p) => sum + p.totalShips, 0)}
                </div>
                <div className="text-sm text-blue-700">Total Ships</div>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {formatNumber(ports.reduce((sum, p) => sum + p.throughputToday, 0))}
                </div>
                <div className="text-sm text-purple-700">Daily TEU</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Routes View */}
      {selectedView === 'routes' && (
        <div className="space-y-4">
          {routes.map((route) => (
            <div key={route.routeId} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{getModeIcon(route.mode)}</div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      {route.origin} → {route.destination}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>📦 {route.capacity}</span>
                      <span>🔄 {route.frequency}</span>
                      <span>💰 {RegulatoryAPI.formatCurrency(route.cost, route.currency)}</span>
                    </div>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRouteStatusColor(route.status)}`}>
                  {route.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gray-50 p-3 rounded-md">
                  <div className="text-gray-600 text-sm">Transit Time</div>
                  <div className="text-lg font-bold text-gray-900">
                    {route.averageTransitTime} {route.mode === 'air' ? 'hours' : 'days'}
                  </div>
                </div>
                <div className="bg-gray-50 p-3 rounded-md">
                  <div className="text-gray-600 text-sm">Current Delay</div>
                  <div className={`text-lg font-bold ${route.currentDelay > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {route.currentDelay > 0 ? `+${route.currentDelay}` : route.currentDelay} {route.mode === 'air' ? 'hrs' : 'days'}
                  </div>
                </div>
                <div className="bg-gray-50 p-3 rounded-md">
                  <div className="text-gray-600 text-sm">Cost per Unit</div>
                  <div className="text-lg font-bold text-blue-600">
                    {RegulatoryAPI.formatCurrency(route.cost, route.currency)}
                  </div>
                </div>
                <div className="bg-gray-50 p-3 rounded-md">
                  <div className="text-gray-600 text-sm">Last Updated</div>
                  <div className="text-lg font-bold text-gray-900">
                    {RegulatoryAPI.getTimeAgo(route.lastUpdated)}
                  </div>
                </div>
              </div>

              {/* Route Performance Indicator */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Performance:</span>
                  {route.status === 'normal' && <span className="text-green-600">✅ On Schedule</span>}
                  {route.status === 'delayed' && <span className="text-yellow-600">⚠️ Minor Delays</span>}
                  {route.status === 'disrupted' && <span className="text-orange-600">🚨 Major Disruption</span>}
                  {route.status === 'suspended' && <span className="text-red-600">❌ Service Suspended</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Customs View */}
      {selectedView === 'customs' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {customs.map((customsData) => {
              const port = ports.find(p => p.portCode === customsData.portCode);
              return (
                <div key={customsData.portCode} className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl">📋</span>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{port?.portName || customsData.portCode}</h3>
                      <p className="text-sm text-gray-600">Customs Operations</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Clearance Time */}
                    <div className="bg-blue-50 p-3 rounded-md">
                      <div className="text-blue-600 text-sm">Avg Clearance Time</div>
                      <div className="text-2xl font-bold text-blue-800">{customsData.averageClearanceTime}h</div>
                    </div>

                    {/* Processing Stats */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-gray-50 p-3 rounded-md">
                        <div className="text-gray-600 text-sm">Pending</div>
                        <div className="text-lg font-bold text-orange-600">{formatNumber(customsData.pendingDeclarations)}</div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-md">
                        <div className="text-gray-600 text-sm">Processed Today</div>
                        <div className="text-lg font-bold text-green-600">{formatNumber(customsData.processedToday)}</div>
                      </div>
                    </div>

                    {/* Revenue & Compliance */}
                    <div className="space-y-3">
                      <div className="bg-green-50 p-3 rounded-md">
                        <div className="text-green-600 text-sm">Duty Collected Today</div>
                        <div className="text-lg font-bold text-green-800">
                          {RegulatoryAPI.formatCurrency(customsData.dutyCollected, customsData.currency)}
                        </div>
                      </div>
                      
                      <div className="bg-purple-50 p-3 rounded-md">
                        <div className="text-purple-600 text-sm">Compliance Rate</div>
                        <div className="text-lg font-bold text-purple-800">{customsData.complianceRate}%</div>
                        <div className="w-full bg-purple-200 rounded-full h-2 mt-1">
                          <div 
                            className="bg-purple-600 h-2 rounded-full"
                            style={{ width: `${customsData.complianceRate}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-gray-500 pt-2 border-t border-gray-200">
                      Updated: {RegulatoryAPI.getTimeAgo(customsData.lastUpdated)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Customs Performance Summary */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4">📈 Customs Performance Overview</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {(customs.reduce((sum, c) => sum + c.averageClearanceTime, 0) / customs.length).toFixed(1)}h
                </div>
                <div className="text-sm text-blue-700">Avg Clearance</div>
              </div>
              <div className="text-center p-3 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">
                  {formatNumber(customs.reduce((sum, c) => sum + c.pendingDeclarations, 0))}
                </div>
                <div className="text-sm text-orange-700">Pending Total</div>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {formatNumber(customs.reduce((sum, c) => sum + c.dutyCollected, 0) / 10000000)}Cr
                </div>
                <div className="text-sm text-green-700">Total Duty (₹)</div>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {(customs.reduce((sum, c) => sum + c.complianceRate, 0) / customs.length).toFixed(1)}%
                </div>
                <div className="text-sm text-purple-700">Avg Compliance</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="text-center text-gray-500 text-sm py-4">
        <p>Data updates every 45 seconds • Last refresh: {new Date().toLocaleTimeString()}</p>
        <p className="text-xs mt-1">Port data from Indian Ports Association, Customs from CBIC, Logistics from industry sources</p>
      </div>
    </div>
  );
};

export default PortsLogistics;