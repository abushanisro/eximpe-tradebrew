import { TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NAVIGATION_LINKS, APP_CONFIG } from "@/constants";

const Navigation = () => {
  return (
    <nav className="bg-white border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-3" style={{ padding: '8px' }}>
            <div className="w-10 h-10 bg-gradient-to-r from-[#26A887] to-[#319795] rounded-xl flex items-center justify-center shadow-md">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-[#1A202C] font-inter">{APP_CONFIG.APP_NAME}</span>
            {/* Logo placeholder - Replace with actual logo */}
            {/* <img src="/logo_black.svg" alt="Eximpe" className="h-8" /> */}
          </div>
          
          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            {NAVIGATION_LINKS.map(({ href, label }) => (
              <a 
                key={href}
                href={href} 
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {label}
              </a>
            ))}
          </div>

          {/* Auth Buttons */}
          <div className="flex items-center" style={{ gap: '16px' }}>
            <Button 
              variant="ghost" 
              size="sm" 
              className="hidden sm:flex bg-[#26A887] hover:bg-[#219E7A] text-white font-bold rounded border-0"
              style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700 }}
            >
              Login
            </Button>
            <Button 
              size="sm" 
              className="bg-gradient-to-r from-[#26A887] to-[#319795] hover:opacity-90 text-white font-bold rounded border-0"
              style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700 }}
            >
              Sign Up
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
