import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Filter, 
  MapPin, 
  Star, 
  MessageCircle, 
  Globe, 
  Building,
  Users,
  CheckCircle,
  Mail,
  Phone,
  ExternalLink,
  Eye,
  EyeOff
} from "lucide-react";

interface BusinessProfile {
  id: string;
  name: string;
  type: "importer" | "exporter" | "freelancer" | "service_provider";
  description: string;
  location: string;
  country: string;
  specialties: string[];
  rating: number;
  reviewCount: number;
  verified: boolean;
  contactEmail: string;
  phone?: string;
  website?: string;
  yearsInBusiness: number;
  languages: string[];
  responseTime: string;
  avatar: string;
}

const BusinessDirectory = () => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedCountry, setSelectedCountry] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("rating");
  const [isPaidUser, setIsPaidUser] = useState<boolean>(false); // Set to true for paid users
  const [showListBusinessForm, setShowListBusinessForm] = useState<boolean>(false);

  // Sample business profiles - In real app, this would come from API
  const businessProfiles: BusinessProfile[] = [
    {
      id: "1",
      name: "Global Electronics Trading Co.",
      type: "importer",
      description: "Specialized in consumer electronics import from Asia. 15 years of experience in quality sourcing and compliance.",
      location: "Mumbai",
      country: "India",
      specialties: ["Electronics", "Consumer Goods", "Quality Assurance"],
      rating: 4.8,
      reviewCount: 127,
      verified: true,
      contactEmail: "contact@globalelectronics.com",
      phone: "+91 98765 43210",
      website: "www.globalelectronics.com",
      yearsInBusiness: 15,
      languages: ["English", "Hindi", "Chinese"],
      responseTime: "< 2 hours",
      avatar: "G"
    },
    {
      id: "2",
      name: "Sarah Chen - Trade Consultant",
      type: "freelancer",
      description: "Independent trade finance consultant. Expert in Letters of Credit, export documentation, and compliance.",
      location: "Delhi",
      country: "India",
      specialties: ["Trade Finance", "Documentation", "Compliance", "LC Processing"],
      rating: 4.9,
      reviewCount: 89,
      verified: true,
      contactEmail: "sarah@tradeconsult.pro",
      yearsInBusiness: 8,
      languages: ["English", "Mandarin", "Hindi"],
      responseTime: "< 1 hour",
      avatar: "S"
    },
    {
      id: "6",
      name: "Spice Route Exports",
      type: "exporter",
      description: "Premium spice and food products exporter to Middle East and Europe. FSSAI certified with organic options.",
      location: "Kochi",
      country: "India",
      specialties: ["Spices", "Organic Products", "Food Safety", "Quality Control"],
      rating: 4.8,
      reviewCount: 134,
      verified: true,
      contactEmail: "info@spiceroute.com",
      website: "www.spiceroute.com",
      yearsInBusiness: 18,
      languages: ["English", "Malayalam", "Arabic"],
      responseTime: "< 3 hours",
      avatar: "SP"
    }
  ];

  const businessTypes = [
    { value: "all", label: "All Types" },
    { value: "importer", label: "Importers" },
    { value: "exporter", label: "Exporters" },
    { value: "freelancer", label: "Freelancers" },
    { value: "service_provider", label: "Service Providers" },
  ];

  const countries = [
    { value: "all", label: "All Countries" },
    { value: "India", label: "India" },
    { value: "China", label: "China" },
    { value: "USA", label: "United States" },
    { value: "Germany", label: "Germany" },
  ];

  const filteredBusinesses = businessProfiles.filter((business) => {
    const matchesSearch = business.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         business.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         business.specialties.some(specialty => specialty.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = selectedType === "all" || business.type === selectedType;
    const matchesCountry = selectedCountry === "all" || business.country === selectedCountry;
    
    return matchesSearch && matchesType && matchesCountry;
  }).sort((a, b) => {
    switch (sortBy) {
      case "rating":
        return b.rating - a.rating;
      case "reviews":
        return b.reviewCount - a.reviewCount;
      case "experience":
        return b.yearsInBusiness - a.yearsInBusiness;
      default:
        return 0;
    }
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "importer": return "IMP";
      case "exporter": return "EXP";
      case "freelancer": return "FRL";
      case "service_provider": return "SRV";
      default: return "BIZ";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "importer": return "bg-blue-100 text-blue-800";
      case "exporter": return "bg-green-100 text-green-800";
      case "freelancer": return "bg-purple-100 text-purple-800";
      case "service_provider": return "bg-orange-100 text-orange-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const handleContactBusiness = (business: BusinessProfile) => {
    const subject = `Business Inquiry via TradeBrew Directory`;
    const body = `Hi ${business.name},

I found your profile on TradeBrew Business Directory and I'm interested in your services.

Business: ${business.name}
Specialties: ${business.specialties.join(", ")}

I would like to discuss potential collaboration opportunities.

Best regards,
[Your Name]`;

    window.open(`mailto:${business.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  return (
    <Card className="shadow-xl border-0 bg-gradient-to-br from-white via-slate-50 to-white relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-purple-50/30 via-transparent to-blue-50/30 pointer-events-none" />
      <CardHeader className="pb-6 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-600 flex items-center justify-center shadow-lg transform -rotate-3 hover:rotate-0 transition-transform duration-300">
              <Building className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold text-[#1A202C] font-inter bg-gradient-to-r from-gray-900 to-purple-800 bg-clip-text text-transparent">Business Directory</CardTitle>
              <p className="text-sm text-gray-600 font-medium">Connect with verified trade professionals</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              onClick={() => setShowListBusinessForm(true)}
              className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold rounded-xl px-4 py-2 border-0 transition-all duration-300 shadow-md text-sm"
              style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700 }}
            >
              <Building className="w-4 h-4 mr-2" />
              List Your Business
            </Button>
            <Badge className="bg-gradient-to-r from-purple-500 to-blue-500 text-white border-0 shadow-md px-3 py-1">
              <Users className="w-3 h-3 mr-1" />
              {filteredBusinesses.length} Businesses
            </Badge>
          </div>
        </div>
        
      </CardHeader>
      
      <CardContent className="space-y-6 relative z-10" style={{ height: '600px', overflow: 'hidden' }}>
        {/* Search and Filters */}
        <div className="space-y-4 p-4 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100 shadow-sm mb-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search businesses, specialties, or services..."
              className="pl-12 h-12 border-2 border-gray-200 focus:border-purple-500 rounded-xl font-medium transition-colors"
            />
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="h-10 border-2 border-gray-200 focus:border-purple-500 rounded-lg font-medium text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {businessTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={selectedCountry} onValueChange={setSelectedCountry}>
              <SelectTrigger className="h-10 border-2 border-gray-200 focus:border-blue-500 rounded-lg font-medium text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {countries.map((country) => (
                  <SelectItem key={country.value} value={country.value}>
                    {country.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-10 border-2 border-gray-200 focus:border-indigo-500 rounded-lg font-medium text-sm">
                <SelectValue placeholder="Sort by..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rating">Highest Rated</SelectItem>
                <SelectItem value="reviews">Most Reviews</SelectItem>
                <SelectItem value="experience">Most Experienced</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="outline" className="h-10 border-2 border-gray-200 hover:border-gray-300 rounded-lg font-medium text-sm">
              <Filter className="w-4 h-4 mr-1" />
              Filters
            </Button>
          </div>
        </div>

        {/* Scrollable Business Listings Container */}
        <div className="flex-1 overflow-y-auto pr-2 relative" style={{ height: 'calc(100% - 140px)' }}>
          <div className="space-y-4">
            {/* Show censored business listings for non-paid users, real listings for paid users */}
            {filteredBusinesses.map((business) => (
              <Card key={business.id} className="hover:shadow-lg transition-all duration-300 bg-white/90 backdrop-blur-sm border border-gray-100 relative">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      {/* Avatar */}
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-500 via-blue-500 to-indigo-500 rounded-xl flex items-center justify-center text-white font-bold text-sm font-inter shadow-md">
                        {business.avatar}
                      </div>
                      
                      {/* Business Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-base text-gray-900 truncate hover:text-purple-700 transition-colors">
                            {business.name}
                          </h3>
                          {business.verified && (
                            <div className="flex items-center gap-1 bg-green-100 px-1.5 py-0.5 rounded-full">
                              <CheckCircle className="w-3 h-3 text-green-600" />
                              <span className="text-xs font-semibold text-green-700">Verified</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <Badge className={`${getTypeColor(business.type)} text-xs font-bold px-2 py-0.5 rounded-full`}>
                            {getTypeIcon(business.type)}
                          </Badge>
                          <div className="flex items-center gap-1 text-xs text-gray-600 bg-gray-50 px-2 py-0.5 rounded-full">
                            <MapPin className="w-3 h-3 text-gray-500" />
                            <span className="font-medium">{business.location}</span>
                          </div>
                          <div className="flex items-center gap-1 text-xs bg-yellow-50 px-2 py-0.5 rounded-full">
                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            <span className="font-bold text-yellow-700">{business.rating}</span>
                          </div>
                        </div>
                        
                        <p className="text-sm text-gray-700 mb-2 line-clamp-1">
                          {business.description}
                        </p>
                        
                        <div className="flex flex-wrap gap-1 mb-2">
                          {business.specialties.slice(0, 2).map((specialty, index) => (
                            <Badge key={index} variant="outline" className="text-xs font-medium px-1.5 py-0.5 border-purple-200 text-purple-700 bg-purple-50">
                              {specialty}
                            </Badge>
                          ))}
                          {business.specialties.length > 2 && (
                            <Badge variant="outline" className="text-xs font-medium px-1.5 py-0.5 border-gray-300 text-gray-600 bg-gray-50">
                              +{business.specialties.length - 2}
                            </Badge>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-3 text-xs text-gray-600">
                          <span className="font-medium">{business.yearsInBusiness}y exp</span>
                          <span className="font-medium">{business.responseTime}</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex flex-col gap-2 ml-3">
                      <Button
                        onClick={() => handleContactBusiness(business)}
                        className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-lg px-3 py-1.5 border-0 transition-all duration-300 shadow-md text-xs"
                        style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700 }}
                      >
                        <Mail className="w-3 h-3 mr-1" />
                        Contact
                      </Button>
                      
                      <div className="flex gap-1">
                        {business.phone && (
                          <Button size="sm" variant="outline" className="p-1.5 rounded-lg border-2 hover:bg-green-50 hover:border-green-300 transition-colors">
                            <Phone className="w-3 h-3 text-green-600" />
                          </Button>
                        )}
                        {business.website && (
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="p-1.5 rounded-lg border-2 hover:bg-blue-50 hover:border-blue-300 transition-colors"
                            onClick={() => window.open(business.website, '_blank')}
                          >
                            <ExternalLink className="w-3 h-3 text-blue-600" />
                          </Button>
                        )}
                        <Button size="sm" variant="outline" className="p-1.5 rounded-lg border-2 hover:bg-purple-50 hover:border-purple-300 transition-colors">
                          <MessageCircle className="w-3 h-3 text-purple-600" />
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                </CardContent>
              </Card>
            ))}
            
            {/* Empty State */}
            {filteredBusinesses.length === 0 && (
              <div className="text-center py-8">
                <Building className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2 text-sm">No businesses found</h3>
                <p className="text-gray-600 mb-3 text-xs">
                  Try adjusting your search criteria
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedType("all");
                    setSelectedCountry("all");
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            )}

            {/* Premium Subscription Prompt for Non-Paid Users */}
            {!isPaidUser && (
              <div className="bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 rounded-2xl border-2 border-amber-200 shadow-xl p-6 mt-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Eye className="w-8 h-8 text-white" />
                  </div>
                  
                  <h3 className="text-xl font-bold text-amber-900 mb-3 font-inter">
                    Unlock Full Business Details
                  </h3>
                  
                  <p className="text-amber-800 mb-4 text-sm font-medium leading-relaxed">
                    Get access to contact information, verified profiles, and direct messaging.
                  </p>
                  
                  <div className="space-y-3 mb-4 text-left">
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                      <span className="text-amber-800">View {businessProfiles.length}+ verified business profiles</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                      <span className="text-amber-800">Access contact information & direct messaging</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                      <span className="text-amber-800">Advanced search and filtering</span>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <Button 
                      className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold rounded-xl py-3 border-0 transition-all duration-300 shadow-lg text-sm"
                      style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700 }}
                      onClick={() => setIsPaidUser(true)}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Upgrade to Premium
                    </Button>
                    
                    <Button 
                      variant="outline"
                      className="w-full border-2 border-amber-300 text-amber-700 hover:bg-amber-100 font-medium rounded-xl py-2 text-sm"
                      onClick={() => setIsPaidUser(true)}
                    >
                      Start Free Trial
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Join Our Directory - Always visible */}
            <div className="bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 rounded-2xl border border-green-200 shadow-md p-6 mt-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Building className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-green-900 font-inter mb-2">Have a Business?</h3>
                <p className="text-green-800 text-sm font-medium mb-4 leading-relaxed">
                  Join our directory and connect with trade professionals worldwide.
                </p>
                <Button 
                  onClick={() => setShowListBusinessForm(true)}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold rounded-xl px-6 py-3 border-0 transition-all duration-300 shadow-md text-sm"
                  style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700 }}
                >
                  <Building className="w-4 h-4 mr-2" />
                  List Your Business - Free
                  <ExternalLink className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          </div>

          {/* Single Overlay for non-paid users covering entire business listings */}
          {!isPaidUser && (
            <div className="absolute inset-0 bg-gradient-to-r from-gray-100/80 to-gray-200/80 rounded-lg flex items-center justify-center backdrop-blur-[2px]">
              <div className="text-center p-4">
                <EyeOff className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-600">Upgrade to view details</p>
              </div>
            </div>
          )}
        </div>

        {/* List Your Business Modal */}
        {showListBusinessForm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                      <Building className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">List Your Business</h2>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowListBusinessForm(false)}
                    className="h-8 w-8 p-0 hover:bg-gray-100"
                  >
                    ✕
                  </Button>
                </div>
                <p className="text-gray-600 mt-2">Join our directory of verified trade professionals</p>
              </div>

              <div className="p-6 space-y-6">
                {/* Business Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Building className="w-5 h-5 text-green-600" />
                    Business Information
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Business Name *</label>
                      <Input placeholder="Enter your business name" className="h-10" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Business Type *</label>
                      <Select>
                        <SelectTrigger className="h-10">
                          <SelectValue placeholder="Select business type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="importer">Importer</SelectItem>
                          <SelectItem value="exporter">Exporter</SelectItem>
                          <SelectItem value="freelancer">Freelancer</SelectItem>
                          <SelectItem value="service_provider">Service Provider</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Business Description *</label>
                      <textarea 
                        className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        rows={3}
                        placeholder="Describe your business, services, and expertise..."
                      ></textarea>
                    </div>
                  </div>
                </div>

                {/* Location & Contact */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-green-600" />
                    Location & Contact
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
                      <Input placeholder="e.g., Mumbai, Delhi" className="h-10" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Country *</label>
                      <Select>
                        <SelectTrigger className="h-10">
                          <SelectValue placeholder="Select country" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="India">India</SelectItem>
                          <SelectItem value="China">China</SelectItem>
                          <SelectItem value="USA">United States</SelectItem>
                          <SelectItem value="Germany">Germany</SelectItem>
                          <SelectItem value="Japan">Japan</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                      <Input type="email" placeholder="business@example.com" className="h-10" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                      <Input placeholder="+91 98765 43210" className="h-10" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Website</label>
                      <Input placeholder="https://www.yourwebsite.com" className="h-10" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Years in Business *</label>
                      <Input type="number" placeholder="5" className="h-10" />
                    </div>
                  </div>
                </div>

                {/* Specialties */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Star className="w-5 h-5 text-green-600" />
                    Specialties & Services
                  </h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Specialties (comma-separated) *</label>
                    <Input placeholder="e.g., Electronics, Textiles, Quality Assurance" className="h-10" />
                    <p className="text-xs text-gray-500 mt-1">Enter your main areas of expertise separated by commas</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Languages Spoken</label>
                    <Input placeholder="e.g., English, Hindi, Chinese" className="h-10" />
                  </div>
                </div>

                {/* Terms and Submit */}
                <div className="space-y-4 pt-4 border-t border-gray-200">
                  <div className="flex items-start gap-3">
                    <input type="checkbox" className="mt-1" />
                    <label className="text-sm text-gray-600">
                      I agree to the <span className="text-green-600 font-medium">Terms of Service</span> and confirm that all information provided is accurate. I understand that my listing will be reviewed before publication.
                    </label>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={() => setShowListBusinessForm(false)}
                      className="flex-1 h-11"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={() => {
                        // Handle form submission
                        alert('Business listing submitted for review!');
                        setShowListBusinessForm(false);
                      }}
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold h-11"
                    >
                      Submit for Review
                    </Button>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start gap-2">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-white text-xs">ℹ</span>
                      </div>
                      <div className="text-sm">
                        <div className="font-medium text-blue-900 mb-1">Review Process</div>
                        <div className="text-blue-700">
                          • Your listing will be reviewed within 24-48 hours<br/>
                          • We'll verify your business information and credentials<br/>
                          • You'll receive an email confirmation once approved
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BusinessDirectory;