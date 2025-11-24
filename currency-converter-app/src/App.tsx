import { useState } from 'react'
import CurrencyConverter from './components/CurrencyConverter'
import BankingDashboard from './components/BankingDashboard'
import MoneyTransfer from './components/MoneyTransfer'
import FinancialNews from './components/FinancialNews'
import LiveTradeDashboard from './components/LiveTradeDashboard'
import RegulatoryWatch from './components/RegulatoryWatch'
import PortsLogistics from './components/PortsLogistics'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'currency' | 'banking' | 'transfer' | 'news' | 'regulatory' | 'logistics'>('dashboard')

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
          Financial Services Platform
        </h1>
        
        {/* Navigation Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-lg p-1 shadow-md flex flex-wrap gap-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3 py-2 rounded-md font-medium transition-colors text-xs ${
                activeTab === 'dashboard'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              📈 Live
            </button>
            <button
              onClick={() => setActiveTab('currency')}
              className={`px-3 py-2 rounded-md font-medium transition-colors text-xs ${
                activeTab === 'currency'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              💱 FX
            </button>
            <button
              onClick={() => setActiveTab('banking')}
              className={`px-3 py-2 rounded-md font-medium transition-colors text-xs ${
                activeTab === 'banking'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              🏦 Banking
            </button>
            <button
              onClick={() => setActiveTab('transfer')}
              className={`px-3 py-2 rounded-md font-medium transition-colors text-xs ${
                activeTab === 'transfer'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              💸 Transfer
            </button>
            <button
              onClick={() => setActiveTab('news')}
              className={`px-3 py-2 rounded-md font-medium transition-colors text-xs ${
                activeTab === 'news'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              📰 News
            </button>
            <button
              onClick={() => setActiveTab('regulatory')}
              className={`px-3 py-2 rounded-md font-medium transition-colors text-xs ${
                activeTab === 'regulatory'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              ⚖️ Regulatory
            </button>
            <button
              onClick={() => setActiveTab('logistics')}
              className={`px-3 py-2 rounded-md font-medium transition-colors text-xs ${
                activeTab === 'logistics'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              🚢 Ports
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="mb-8">
          {activeTab === 'dashboard' && <LiveTradeDashboard />}
          {activeTab === 'currency' && <CurrencyConverter />}
          {activeTab === 'banking' && <BankingDashboard />}
          {activeTab === 'transfer' && <MoneyTransfer accounts={[]} />}
          {activeTab === 'news' && <FinancialNews />}
          {activeTab === 'regulatory' && <RegulatoryWatch />}
          {activeTab === 'logistics' && <PortsLogistics />}
        </div>

        {/* Footer */}
        <footer className="text-center text-gray-600 text-sm">
          <p>🚀 Real-time data powered by multiple financial APIs • Auto-refresh enabled</p>
          <p className="text-xs mt-1">Markets: 30s • News: 60s • Regulatory: 45s • Ports: 45s</p>
          <p className="text-xs mt-1">Fixer.io • Raiffeisen Bank • NewsAPI • CBIC • Indian Ports Association</p>
        </footer>
      </div>
    </div>
  )
}

export default App
