import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import ErrorBoundary from "@/components/ErrorBoundary";
import CurrencyMarkets from "@/components/CurrencyMarkets";
import TradeFinanceRates from "@/components/TradeFinanceRates";
import ExportCommodities from "@/components/ExportCommodities";
import GlobalIndicators from "@/components/GlobalIndicators";
import RegulatoryWatch from "@/components/RegulatoryWatch";
import PortsLogistics from "@/components/PortsLogistics";
import TradeImpact from "@/components/TradeImpact";
import RealTimeNews from "@/components/RealTimeNews";
import TodaysCalendar from "@/components/TodaysCalendar";
import EmailSubscription from "@/components/EmailSubscription";
import ImportCostCalculator from "@/components/business/ImportCostCalculator";
import BusinessDirectory from "@/components/business/BusinessDirectory";
import UserOnboarding from "@/components/onboarding/UserOnboarding";
import { Clock, TrendingUp, AlertTriangle } from "lucide-react";
import { APP_CONFIG, DATE_FORMAT_OPTIONS, TIME_FORMAT_OPTIONS } from "@/constants";

const Index = () => {
  const [lastUpdate, setLastUpdate] = useState(() => new Date());
  const [nextRefresh, setNextRefresh] = useState<number>(APP_CONFIG.REFRESH_INTERVAL);

  useEffect(() => {
    const interval = setInterval(() => {
      setNextRefresh((prev) => {
        if (prev <= 1) {
          setLastUpdate(new Date());
          return APP_CONFIG.REFRESH_INTERVAL;
        }
        return prev - 1;
      });
    }, APP_CONFIG.UPDATE_INTERVAL);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (date: Date): string => {
    try {
      return date.toLocaleTimeString('en-US', TIME_FORMAT_OPTIONS);
    } catch {
      return new Date().toLocaleTimeString();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Header */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
        <div className="inline-flex items-center gap-2 bg-[#26A887]/10 text-[#26A887] px-4 py-2 rounded-full text-sm font-medium mb-4 font-inter">
          <Clock className="w-4 h-4" />
          <span>{new Date().toLocaleDateString('en-US', DATE_FORMAT_OPTIONS)}</span>
        </div>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-3 text-[#1A202C] font-inter">
          TRADE MORNING BREW
        </h1>
        <p className="text-lg text-[#A0AEC0] max-w-2xl mx-auto font-inter">
          {APP_CONFIG.APP_TAGLINE}
        </p>
        <div className="mt-4 flex items-center justify-center gap-2 text-sm text-[#A0AEC0] font-inter">
          <span>Last updated: {formatTime(lastUpdate)}</span>
          <span>•</span>
          <span>Next refresh: <span className="text-[#26A887] font-semibold">{nextRefresh}s</span></span>
        </div>
      </header>


      {/* Main Dashboard Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <ErrorBoundary>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <ErrorBoundary>
              <CurrencyMarkets />
            </ErrorBoundary>
            <ErrorBoundary>
              <TradeFinanceRates />
            </ErrorBoundary>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <ErrorBoundary>
              <ExportCommodities />
            </ErrorBoundary>
            <ErrorBoundary>
              <GlobalIndicators />
            </ErrorBoundary>
          </div>

          {/* Real-Time News */}
          <div className="mb-6">
            <ErrorBoundary>
              <RealTimeNews />
            </ErrorBoundary>
          </div>

          {/* Regulatory Watch & Ports */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <ErrorBoundary>
              <RegulatoryWatch />
            </ErrorBoundary>
            <ErrorBoundary>
              <PortsLogistics />
            </ErrorBoundary>
          </div>

          {/* Trade Impact - Full Width */}
          <div className="mb-6">
            <ErrorBoundary>
              <TradeImpact />
            </ErrorBoundary>
          </div>

          {/* Today's Calendar */}
          <div className="mb-8">
            <ErrorBoundary>
              <TodaysCalendar />
            </ErrorBoundary>
          </div>

          {/* User Growth Features */}
          <div className="mb-8">
            <ErrorBoundary>
              <UserOnboarding />
            </ErrorBoundary>
          </div>

          {/* Business Tools Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <ErrorBoundary>
              <ImportCostCalculator />
            </ErrorBoundary>
            <ErrorBoundary>
              <BusinessDirectory />
            </ErrorBoundary>
          </div>

          {/* Email Newsletter Subscription */}
          <div className="mb-8">
            <ErrorBoundary>
              <EmailSubscription />
            </ErrorBoundary>
          </div>
        </ErrorBoundary>

        {/* Disclaimer */}
        <div className="mb-8 p-6 rounded-xl bg-[#F7FAFC] border border-[#26A887]/20 shadow-sm">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-[#ECC94B] flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-[#1A202C] mb-2 font-inter">Investment Disclaimer</h3>
              <p className="text-sm text-[#A0AEC0] leading-relaxed font-inter">
                Cross-border trade involves significant currency, credit, and regulatory risks. Past performance does not guarantee future results. 
                The information presented is for educational purposes only and should not be considered as personalized investment advice. 
                Always consult with qualified trade finance professionals before making business decisions.
              </p>
            </div>
          </div>
        </div>

        {/* Data Sources */}
        <div className="text-center text-sm text-[#A0AEC0] mb-8 p-4 bg-[#F7FAFC] rounded-xl border border-[#26A887]/10 font-inter">
          <p className="mb-1">
            <span className="font-semibold text-[#1A202C]">Data Sources:</span> RBI, Customs, Major Banks, International Exchanges
          </p>
          <p className="mb-1">
            <span className="font-semibold text-[#1A202C]">Compiled by:</span> Trade Intelligence Desk
          </p>
          <p>
            <span className="font-semibold text-[#1A202C]">Next Update:</span> 30th August 2025, 7:00 AM
          </p>
        </div>
      </div>

      {/* Enhanced Footer */}
      <footer className="bg-[#1A202C] text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand Section */}
            <div className="col-span-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-[#26A887] to-[#319795] rounded-xl flex items-center justify-center shadow-lg">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold font-inter">{APP_CONFIG.APP_NAME}</span>
              </div>
              <p className="text-sm text-[#A0AEC0] mb-4 font-inter">
                We Simplify Your Business
              </p>
              <div className="flex gap-3">
                <a href="#" className="w-8 h-8 rounded-full bg-primary/20 hover:bg-primary/30 flex items-center justify-center transition-colors">
                  <span className="text-sm">𝕏</span>
                </a>
                <a href="#" className="w-8 h-8 rounded-full bg-primary/20 hover:bg-primary/30 flex items-center justify-center transition-colors">
                  <span className="text-sm">in</span>
                </a>
                <a href="#" className="w-8 h-8 rounded-full bg-primary/20 hover:bg-primary/30 flex items-center justify-center transition-colors">
                  <span className="text-sm">f</span>
                </a>
              </div>
            </div>

            {/* Company Links */}
            <div>
              <h3 className="font-semibold text-white mb-4">Company</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-gray-300 hover:text-primary transition-colors">About {APP_CONFIG.APP_NAME}</a></li>
                <li><a href="#" className="text-gray-300 hover:text-primary transition-colors">Request Demo</a></li>
                <li><a href="#" className="text-gray-300 hover:text-primary transition-colors">Contact Us</a></li>
                <li><a href="#" className="text-gray-300 hover:text-primary transition-colors">Support</a></li>
                <li><a href="#" className="text-gray-300 hover:text-primary transition-colors">News Room</a></li>
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h3 className="font-semibold text-white mb-4">Resources</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-gray-300 hover:text-primary transition-colors">Currency Converter</a></li>
                <li><a href="#" className="text-gray-300 hover:text-primary transition-colors">Market Analysis</a></li>
                <li><a href="#" className="text-gray-300 hover:text-primary transition-colors">Trade Finance Guide</a></li>
                <li><a href="#" className="text-gray-300 hover:text-primary transition-colors">API Documentation</a></li>
                <li><a href="#" className="text-gray-300 hover:text-primary transition-colors">Privacy Policy</a></li>
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h3 className="font-semibold text-white mb-4">Reach Us</h3>
              <ul className="space-y-3 text-sm text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-primary"></span>
                  <span>88 Circular Road, #02-01, 049422, Singapore</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary"></span>
                  <span>WeWork Express Towers, Nariman Point, Mumbai, India 400021</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary"></span>
                  <span>support@tradebrew.com</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-8 pt-8 border-t border-gray-700 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-400">
              © 2025 {APP_CONFIG.APP_NAME}. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm">
              <a href="#" className="text-gray-400 hover:text-primary transition-colors">Terms and Conditions</a>
              <a href="#" className="text-gray-400 hover:text-primary transition-colors">Privacy Policy</a>
            </div>
          </div>
        </div>

      </footer>
    </div>
  );
};

export default Index;
