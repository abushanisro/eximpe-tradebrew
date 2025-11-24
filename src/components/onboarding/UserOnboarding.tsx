import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  UserPlus, 
  Building, 
  Globe, 
  Target, 
  CheckCircle, 
  ArrowRight,
  Sparkles,
  Gift,
  Users,
  TrendingUp,
  Star
} from "lucide-react";

interface OnboardingData {
  businessName: string;
  userType: string;
  primaryGoal: string;
  experience: string;
  monthlyVolume: string;
  interests: string[];
  email: string;
  phone: string;
  country: string;
  companySize: string;
}

const UserOnboarding = () => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isCompleting, setIsCompleting] = useState<boolean>(false);
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({
    businessName: "",
    userType: "",
    primaryGoal: "",
    experience: "",
    monthlyVolume: "",
    interests: [],
    email: "",
    phone: "",
    country: "",
    companySize: ""
  });

  const totalSteps = 4;

  const userTypes = [
    { value: "importer", label: "Importer", description: "I buy products from international suppliers" },
    { value: "exporter", label: "Exporter", description: "I sell products to international markets" },
    { value: "freelancer", label: "Trade Consultant", description: "I provide trade and logistics services" },
    { value: "service_provider", label: "Service Provider", description: "I offer trade-related services" }
  ];

  const primaryGoals = [
    { value: "find_suppliers", label: "Find Reliable Suppliers" },
    { value: "expand_markets", label: "Expand to New Markets" },
    { value: "optimize_costs", label: "Optimize Import/Export Costs" },
    { value: "compliance", label: "Stay Compliant with Regulations" },
    { value: "network", label: "Build Trade Network" },
    { value: "market_insights", label: "Get Market Insights" }
  ];

  const experienceLevels = [
    { value: "beginner", label: "Just Starting Out", subtitle: "0-1 years" },
    { value: "intermediate", label: "Some Experience", subtitle: "2-5 years" },
    { value: "advanced", label: "Experienced", subtitle: "5+ years" },
    { value: "expert", label: "Industry Expert", subtitle: "10+ years" }
  ];

  const interestOptions = [
    "Live Market Data", "Currency Tracking", "Trade Finance", "Import Cost Calculator",
    "Business Directory", "Regulatory Updates", "Shipping Logistics", "Market Analysis"
  ];

  const handleUpdateData = (field: keyof OnboardingData, value: string | string[]) => {
    setOnboardingData(prev => ({ ...prev, [field]: value }));
  };

  const handleInterestToggle = (interest: string) => {
    const currentInterests = onboardingData.interests;
    if (currentInterests.includes(interest)) {
      handleUpdateData("interests", currentInterests.filter(i => i !== interest));
    } else {
      handleUpdateData("interests", [...currentInterests, interest]);
    }
  };

  const isStepValid = (step: number): boolean => {
    switch (step) {
      case 1: return onboardingData.businessName && onboardingData.userType && onboardingData.primaryGoal;
      case 2: return onboardingData.experience && onboardingData.monthlyVolume;
      case 3: return onboardingData.interests.length >= 2;
      case 4: return onboardingData.email && onboardingData.country;
      default: return false;
    }
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    setIsCompleting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Here you would typically send data to your backend
    console.log("User Onboarding Data:", onboardingData);
    
    setIsCompleting(false);
    setCurrentStep(5); // Welcome step
  };

  const renderProgressBar = () => (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">Setup Progress</span>
        <span className="text-sm text-gray-500">{Math.round((currentStep / totalSteps) * 100)}%</span>
      </div>
      <div className="w-full bg-[#F7FAFC] rounded-full h-3">
        <div 
          className="bg-gradient-to-r from-[#26A887] to-[#319795] h-3 rounded-full transition-all duration-300 shadow-sm"
          style={{ width: `${(currentStep / totalSteps) * 100}%` }}
        />
      </div>
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-gradient-to-r from-[#26A887] to-[#319795] rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
          <Building className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-[#1A202C] mb-2 font-inter">Let's Get Started!</h2>
        <p className="text-[#A0AEC0] font-inter">Tell us about your business to personalize your experience</p>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">Business/Company Name</label>
        <Input
          value={onboardingData.businessName}
          onChange={(e) => handleUpdateData("businessName", e.target.value)}
          placeholder="Enter your business name"
          className="mb-4"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 mb-3 block">What best describes your business?</label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {userTypes.map((type) => (
            <div
              key={type.value}
              className={`p-4 border rounded-lg cursor-pointer transition-all ${
                onboardingData.userType === type.value
                  ? "border-blue-500 bg-blue-50 shadow-sm"
                  : "border-gray-200 hover:border-gray-300"
              }`}
              onClick={() => handleUpdateData("userType", type.value)}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{type.icon}</span>
                <div>
                  <div className="font-medium text-gray-900">{type.label}</div>
                  <div className="text-xs text-gray-600 mt-1">{type.description}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 mb-3 block">What's your primary goal?</label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {primaryGoals.map((goal) => (
            <div
              key={goal.value}
              className={`p-3 border rounded-lg cursor-pointer transition-all text-center ${
                onboardingData.primaryGoal === goal.value
                  ? "border-blue-500 bg-blue-50 shadow-sm"
                  : "border-gray-200 hover:border-gray-300"
              }`}
              onClick={() => handleUpdateData("primaryGoal", goal.value)}
            >
              <span className="text-2xl mb-2 block">{goal.icon}</span>
              <div className="text-xs font-medium text-gray-900">{goal.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Target className="w-8 h-8 text-purple-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Tell Us About Your Experience</h2>
        <p className="text-gray-600">Help us tailor the right tools and insights for your level</p>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 mb-3 block">Your experience in international trade</label>
        <div className="space-y-3">
          {experienceLevels.map((level) => (
            <div
              key={level.value}
              className={`p-4 border rounded-lg cursor-pointer transition-all ${
                onboardingData.experience === level.value
                  ? "border-purple-500 bg-purple-50 shadow-sm"
                  : "border-gray-200 hover:border-gray-300"
              }`}
              onClick={() => handleUpdateData("experience", level.value)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900">{level.label}</div>
                  <div className="text-sm text-gray-600">{level.subtitle}</div>
                </div>
                {onboardingData.experience === level.value && (
                  <CheckCircle className="w-5 h-5 text-purple-600" />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">Monthly trade volume (USD)</label>
        <Select value={onboardingData.monthlyVolume} onValueChange={(value) => handleUpdateData("monthlyVolume", value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select your monthly volume range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="0-10k">$0 - $10,000</SelectItem>
            <SelectItem value="10k-50k">$10,000 - $50,000</SelectItem>
            <SelectItem value="50k-100k">$50,000 - $100,000</SelectItem>
            <SelectItem value="100k-500k">$100,000 - $500,000</SelectItem>
            <SelectItem value="500k-1m">$500,000 - $1,000,000</SelectItem>
            <SelectItem value="1m+">$1,000,000+</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Sparkles className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose Your Interests</h2>
        <p className="text-gray-600">Select the tools and insights you're most interested in (pick at least 2)</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {interestOptions.map((interest) => (
          <div
            key={interest}
            className={`p-3 border rounded-lg cursor-pointer transition-all text-center ${
              onboardingData.interests.includes(interest)
                ? "border-green-500 bg-green-50 shadow-sm"
                : "border-gray-200 hover:border-gray-300"
            }`}
            onClick={() => handleInterestToggle(interest)}
          >
            <div className="text-xs font-medium text-gray-900">{interest}</div>
            {onboardingData.interests.includes(interest) && (
              <CheckCircle className="w-4 h-4 text-green-600 mx-auto mt-1" />
            )}
          </div>
        ))}
      </div>

      <div className="text-center">
        <Badge variant="outline" className="text-xs">
          {onboardingData.interests.length} of {interestOptions.length} selected
        </Badge>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Globe className="w-8 h-8 text-orange-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Almost Done!</h2>
        <p className="text-gray-600">Just a few more details to complete your profile</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Email Address *</label>
          <Input
            type="email"
            value={onboardingData.email}
            onChange={(e) => handleUpdateData("email", e.target.value)}
            placeholder="your@email.com"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Phone (Optional)</label>
          <Input
            type="tel"
            value={onboardingData.phone}
            onChange={(e) => handleUpdateData("phone", e.target.value)}
            placeholder="+1 (555) 123-4567"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Country/Region *</label>
          <Select value={onboardingData.country} onValueChange={(value) => handleUpdateData("country", value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select your country" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="IN">India</SelectItem>
              <SelectItem value="US">United States</SelectItem>
              <SelectItem value="CN">China</SelectItem>
              <SelectItem value="DE">Germany</SelectItem>
              <SelectItem value="JP">Japan</SelectItem>
              <SelectItem value="GB">United Kingdom</SelectItem>
              <SelectItem value="SG">Singapore</SelectItem>
              <SelectItem value="AE">UAE</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Company Size</label>
          <Select value={onboardingData.companySize} onValueChange={(value) => handleUpdateData("companySize", value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select company size" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="solo">Solo/Freelancer</SelectItem>
              <SelectItem value="small">Small (2-10 employees)</SelectItem>
              <SelectItem value="medium">Medium (11-50 employees)</SelectItem>
              <SelectItem value="large">Large (50+ employees)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );

  const renderWelcome = () => (
    <div className="text-center space-y-6">
      <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle className="w-12 h-12 text-white" />
      </div>
      
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Welcome to TradeBrew!</h2>
        <p className="text-lg text-gray-600 mb-6">
          You're all set up! Here's what you can do next:
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="p-4 border border-blue-200 rounded-lg bg-blue-50">
          <TrendingUp className="w-8 h-8 text-blue-600 mx-auto mb-2" />
          <h3 className="font-semibold text-gray-900 mb-1">Track Markets</h3>
          <p className="text-xs text-gray-600">Get real-time currency and commodity prices</p>
        </div>
        <div className="p-4 border border-purple-200 rounded-lg bg-purple-50">
          <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
          <h3 className="font-semibold text-gray-900 mb-1">Connect</h3>
          <p className="text-xs text-gray-600">Find suppliers and trade partners</p>
        </div>
        <div className="p-4 border border-green-200 rounded-lg bg-green-50">
          <Star className="w-8 h-8 text-green-600 mx-auto mb-2" />
          <h3 className="font-semibold text-gray-900 mb-1">Calculate</h3>
          <p className="text-xs text-gray-600">Use import cost and finance calculators</p>
        </div>
      </div>

      <div className="space-y-3">
        <Button 
          className="w-full bg-gradient-to-r from-[#26A887] to-[#319795] hover:opacity-90 text-white py-3 font-bold rounded border-0 transition-all duration-300"
          style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700 }}
          onClick={() => window.location.reload()}
        >
          Start Using TradeBrew
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
        
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-start gap-2">
            <Gift className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-amber-900 text-sm">Welcome Bonus!</div>
              <div className="text-xs text-amber-800 mt-1">
                You've earned 30 days of premium features. Check your dashboard for exclusive tools and insights!
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <Card className="shadow-xl max-w-2xl mx-auto border-0 bg-white">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#26A887] to-[#319795] flex items-center justify-center shadow-md">
              <UserPlus className="w-5 h-5 text-white" />
            </div>
            <CardTitle className="text-xl font-bold text-[#1A202C] font-inter">
              {currentStep <= totalSteps ? "Account Setup" : "Welcome!"}
            </CardTitle>
          </div>
          
          {currentStep <= totalSteps && (
            <div className="text-sm text-gray-500">
              Step {currentStep} of {totalSteps}
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent>
        {currentStep <= totalSteps && renderProgressBar()}
        
        <div className="min-h-[400px]">
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
          {currentStep === 4 && renderStep4()}
          {currentStep === 5 && renderWelcome()}
        </div>
        
        {currentStep <= totalSteps && (
          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 1}
            >
              Previous
            </Button>
            
            {currentStep < totalSteps ? (
              <Button
                onClick={handleNext}
                disabled={!isStepValid(currentStep)}
                className="bg-gradient-to-r from-[#26A887] to-[#319795] hover:opacity-90 text-white font-bold rounded border-0 transition-all duration-300"
                style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700 }}
              >
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleComplete}
                disabled={!isStepValid(currentStep) || isCompleting}
                className="bg-gradient-to-r from-[#26A887] to-[#319795] hover:opacity-90 text-white font-bold rounded border-0 transition-all duration-300"
                style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700 }}
              >
                {isCompleting ? "Setting up..." : "Complete Setup"}
                {!isCompleting && <CheckCircle className="w-4 h-4 ml-2" />}
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default UserOnboarding;