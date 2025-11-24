import React, { useState, useEffect } from 'react';
import { RegulatoryAPI, type RegulatoryUpdate } from '../services/regulatoryApi';

const RegulatoryWatch: React.FC = () => {
  const [updates, setUpdates] = useState<RegulatoryUpdate[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isLive, setIsLive] = useState<boolean>(false);

  useEffect(() => {
    loadRegulatoryData();
    
    // Set up real-time updates
    const unsubscribe = RegulatoryAPI.subscribeToRegulatoryUpdates((data) => {
      setUpdates(data.regulatory);
      setLastUpdate(data.timestamp);
      setIsLive(true);
    });

    return unsubscribe;
  }, []);

  const loadRegulatoryData = async () => {
    setLoading(true);
    try {
      const regulatoryData = await RegulatoryAPI.getRegulatoryUpdates();
      setUpdates(regulatoryData);
      setLastUpdate(new Date().toISOString());
    } catch (error) {
      console.error('Failed to load regulatory data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredUpdates = selectedCategory === 'all' 
    ? updates 
    : updates.filter(update => update.category === selectedCategory);

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return '🚨';
      case 'high': return '⚠️';
      case 'medium': return '📋';
      case 'low': return 'ℹ️';
      default: return '📄';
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-4 text-gray-600">Loading regulatory updates...</span>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
              <span className="text-2xl">⚖️</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Regulatory Watch</h1>
              <p className="text-gray-600">Live compliance and regulatory updates</p>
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

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {['all', 'trade', 'banking', 'customs', 'tax', 'forex', 'compliance'].map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category === 'all' ? '📋 All' : `${getCategoryIcon(category)} ${category.charAt(0).toUpperCase() + category.slice(1)}`}
            </button>
          ))}
        </div>
      </div>

      {/* Regulatory Updates */}
      <div className="space-y-4">
        {filteredUpdates.map((update) => (
          <div
            key={update.id}
            className={`bg-white rounded-lg shadow-md p-6 border-l-4 ${RegulatoryAPI.getSeverityColor(update.severity)}`}
          >
            <div className="flex items-start gap-4">
              <div className="text-3xl">{getSeverityIcon(update.severity)}</div>
              
              <div className="flex-1">
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{update.title}</h3>
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <span className="font-medium">{getCategoryIcon(update.category)} {update.authority}</span>
                      <span>•</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${RegulatoryAPI.getStatusColor(update.status)}`}>
                        {update.status.replace('_', ' ').toUpperCase()}
                      </span>
                      <span>•</span>
                      <span>{RegulatoryAPI.getTimeAgo(update.publishedDate)}</span>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                    update.severity === 'critical' ? 'bg-red-600 text-white' :
                    update.severity === 'high' ? 'bg-orange-600 text-white' :
                    update.severity === 'medium' ? 'bg-yellow-600 text-white' :
                    'bg-blue-600 text-white'
                  }`}>
                    {update.severity.toUpperCase()}
                  </div>
                </div>

                {/* Description */}
                <p className="text-gray-700 leading-relaxed mb-4">{update.description}</p>

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                  <div className="bg-gray-50 p-3 rounded-md">
                    <div className="text-xs text-gray-500 mb-1">Effective Date</div>
                    <div className="font-semibold">{formatDate(update.effectiveDate)}</div>
                  </div>
                  
                  {update.complianceDeadline && (
                    <div className="bg-gray-50 p-3 rounded-md">
                      <div className="text-xs text-gray-500 mb-1">Compliance Deadline</div>
                      <div className="font-semibold text-red-600">{formatDate(update.complianceDeadline)}</div>
                    </div>
                  )}

                  {update.penaltyAmount && (
                    <div className="bg-gray-50 p-3 rounded-md">
                      <div className="text-xs text-gray-500 mb-1">Maximum Penalty</div>
                      <div className="font-semibold text-red-600">
                        {RegulatoryAPI.formatCurrency(update.penaltyAmount, update.currency || 'INR')}
                      </div>
                    </div>
                  )}
                </div>

                {/* Impacted Sectors */}
                <div className="mb-3">
                  <div className="text-sm text-gray-500 mb-2">Impacted Sectors:</div>
                  <div className="flex flex-wrap gap-2">
                    {update.impactedSectors.map((sector, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium"
                      >
                        {sector}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-2">
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700">
                    📄 View Details
                  </button>
                  <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-200">
                    📧 Set Alert
                  </button>
                  {update.documentUrl && (
                    <button className="px-4 py-2 bg-green-100 text-green-700 rounded-md text-sm font-medium hover:bg-green-200">
                      📎 Download
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {filteredUpdates.length === 0 && (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No Updates Found</h3>
            <p className="text-gray-500">
              {selectedCategory === 'all' 
                ? 'No regulatory updates available at this time.' 
                : `No ${selectedCategory} updates available.`}
            </p>
          </div>
        )}
      </div>

      {/* Summary Stats */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4">📊 Regulatory Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-red-50 rounded-lg">
            <div className="text-2xl font-bold text-red-600">
              {updates.filter(u => u.severity === 'critical').length}
            </div>
            <div className="text-sm text-red-700">Critical</div>
          </div>
          <div className="text-center p-3 bg-orange-50 rounded-lg">
            <div className="text-2xl font-bold text-orange-600">
              {updates.filter(u => u.severity === 'high').length}
            </div>
            <div className="text-sm text-orange-700">High Priority</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {updates.filter(u => u.status === 'active').length}
            </div>
            <div className="text-sm text-green-700">Active</div>
          </div>
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {updates.filter(u => u.complianceDeadline && new Date(u.complianceDeadline) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)).length}
            </div>
            <div className="text-sm text-blue-700">Due Soon</div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-gray-500 text-sm py-4">
        <p>Updates refresh every 45 seconds • Last refresh: {new Date().toLocaleTimeString()}</p>
        <p className="text-xs mt-1">Data sourced from CBIC, RBI, GST Council, and other regulatory authorities</p>
      </div>
    </div>
  );
};

export default RegulatoryWatch;