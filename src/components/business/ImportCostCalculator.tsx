import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Calculator, 
  Download, 
  Share2, 
  TrendingUp, 
  Package, 
  Truck, 
  DollarSign,
  Shield,
  AlertTriangle,
  Search,
  Filter
} from "lucide-react";

interface ImportCalculation {
  productCost: number;
  shippingCost: number;
  customsDuty: number;
  insurance: number;
  handlingFees: number;
  totalLandedCost: number;
  profitMargin: number;
  sellingPrice: number;
  profitPerUnit: number;
}

const ImportCostCalculator = () => {
  const [productName, setProductName] = useState<string>("");
  const [productCost, setProductCost] = useState<string>("");
  const [quantity, setQuantity] = useState<string>("1");
  const [shippingMode, setShippingMode] = useState<string>("sea");
  const [originCountry, setOriginCountry] = useState<string>("CN");
  const [hsCode, setHsCode] = useState<string>("");
  const [insurancePercentage, setInsurancePercentage] = useState<string>("1");
  const [desiredMargin, setDesiredMargin] = useState<string>("20");
  const [calculation, setCalculation] = useState<ImportCalculation | null>(null);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);

  const shippingModes = [
    { value: "sea", label: "Sea Freight (15-45 days)", rate: 2.5 },
    { value: "air", label: "Air Freight (3-7 days)", rate: 8.0 },
    { value: "express", label: "Express (2-3 days)", rate: 15.0 },
  ];

  const countries = [
    { value: "CN", label: "China", dutyRate: 10 },
    { value: "US", label: "United States", dutyRate: 5 },
    { value: "DE", label: "Germany", dutyRate: 7.5 },
    { value: "JP", label: "Japan", dutyRate: 6 },
    { value: "KR", label: "South Korea", dutyRate: 8 },
    { value: "TH", label: "Thailand", dutyRate: 12 },
    { value: "VN", label: "Vietnam", dutyRate: 9 },
  ];


  const calculateImportCost = () => {
    if (!productCost || !quantity) return;
    
    setIsCalculating(true);
    
    // Simulate API call delay
    setTimeout(() => {
      const unitCost = parseFloat(productCost);
      const qty = parseInt(quantity);
      const totalProductCost = unitCost * qty;
      
      // Get shipping rate based on mode
      const shippingRate = shippingModes.find(mode => mode.value === shippingMode)?.rate || 2.5;
      const shippingCost = (totalProductCost * shippingRate) / 100;
      
      // Get duty rate based on country
      const dutyRate = countries.find(country => country.value === originCountry)?.dutyRate || 10;
      const customsDuty = (totalProductCost * dutyRate) / 100;
      
      // Calculate insurance
      const insurance = (totalProductCost * parseFloat(insurancePercentage)) / 100;
      
      // Handling fees (fixed percentage)
      const handlingFees = totalProductCost * 0.02; // 2%
      
      // Total landed cost
      const totalLandedCost = totalProductCost + shippingCost + customsDuty + insurance + handlingFees;
      
      // Calculate selling price based on desired margin
      const margin = parseFloat(desiredMargin);
      const sellingPrice = totalLandedCost * (1 + margin / 100);
      const profitPerUnit = (sellingPrice - totalLandedCost) / qty;
      
      setCalculation({
        productCost: totalProductCost,
        shippingCost,
        customsDuty,
        insurance,
        handlingFees,
        totalLandedCost,
        profitMargin: margin,
        sellingPrice,
        profitPerUnit
      });
      
      setIsCalculating(false);
    }, 1000);
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const exportCalculation = () => {
    if (!calculation) return;
    
    const data = {
      product: productName || "Imported Product",
      calculation_details: {
        product_cost: formatCurrency(calculation.productCost),
        shipping_cost: formatCurrency(calculation.shippingCost),
        customs_duty: formatCurrency(calculation.customsDuty),
        insurance: formatCurrency(calculation.insurance),
        handling_fees: formatCurrency(calculation.handlingFees),
        total_landed_cost: formatCurrency(calculation.totalLandedCost),
        selling_price: formatCurrency(calculation.sellingPrice),
        profit_per_unit: formatCurrency(calculation.profitPerUnit),
        profit_margin: `${calculation.profitMargin}%`
      },
      parameters: {
        quantity,
        origin_country: originCountry,
        shipping_mode: shippingMode,
        hs_code: hsCode || "Not specified"
      },
      generated_on: new Date().toISOString(),
      generated_by: "TradeBrew Import Calculator"
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `import-cost-calculation-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const shareCalculation = () => {
    if (!calculation) return;
    
    const shareText = `Import Cost Analysis via TradeBrew:
    
Product: ${productName || "Import Product"}
Quantity: ${quantity} units
Total Landed Cost: ${formatCurrency(calculation.totalLandedCost)}
Suggested Selling Price: ${formatCurrency(calculation.sellingPrice)}
Profit per Unit: ${formatCurrency(calculation.profitPerUnit)}

Calculate your import costs: [Your Website Link]`;

    if (navigator.share) {
      navigator.share({
        title: 'Import Cost Calculation',
        text: shareText,
      });
    } else {
      navigator.clipboard.writeText(shareText);
      alert('Calculation details copied to clipboard!');
    }
  };

  return (
    <Card className="shadow-xl border-0 bg-gradient-to-br from-white via-gray-50 to-white relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-50/30 via-transparent to-green-50/30 pointer-events-none" />
      <CardHeader className="pb-6 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#26A887] via-[#2dd4bf] to-[#319795] flex items-center justify-center shadow-lg transform rotate-3 hover:rotate-0 transition-transform duration-300">
              <Calculator className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold text-[#1A202C] font-inter bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">Import Cost Calculator</CardTitle>
              <p className="text-sm text-gray-600 font-medium">Calculate landed costs & profit margins</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={exportCalculation}
              disabled={!calculation}
              className="h-8 px-2"
            >
              <Download className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6 relative z-10" style={{ height: '600px', overflow: 'hidden' }}>
        <div className="h-full overflow-y-auto pr-2 space-y-6">
        {/* Product Information */}
        <div className="space-y-5 p-6 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <Package className="w-4 h-4 text-white" />
            </div>
            <h3 className="font-bold text-lg text-[#1A202C] font-inter">Product Details</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                Product Name
              </label>
              <Input
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g., Electronics, Textiles, etc."
                className="h-12 border-2 border-gray-200 focus:border-blue-500 rounded-xl font-medium transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                HS Code <span className="text-xs text-gray-500 font-normal">(Optional)</span>
              </label>
              <Input
                value={hsCode}
                onChange={(e) => setHsCode(e.target.value)}
                placeholder="e.g., 8517.12.00"
                className="h-12 border-2 border-gray-200 focus:border-purple-500 rounded-xl font-medium transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                Cost Per Unit <span className="text-green-600 font-bold">₹</span>
              </label>
              <Input
                type="number"
                value={productCost}
                onChange={(e) => setProductCost(e.target.value)}
                placeholder="1000"
                className="h-12 border-2 border-gray-200 focus:border-green-500 rounded-xl font-medium transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                Quantity
              </label>
              <Input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="100"
                className="h-12 border-2 border-gray-200 focus:border-orange-500 rounded-xl font-medium transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Shipping Information */}
        <div className="space-y-5 p-6 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center">
              <Truck className="w-4 h-4 text-white" />
            </div>
            <h3 className="font-bold text-lg text-[#1A202C] font-inter">Shipping & Origin</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                Origin Country
              </label>
              <Select value={originCountry} onValueChange={setOriginCountry}>
                <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-red-500 rounded-xl font-medium">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country.value} value={country.value}>
                      {country.label} (Duty: {country.dutyRate}%)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-cyan-500"></div>
                Shipping Mode
              </label>
              <Select value={shippingMode} onValueChange={setShippingMode}>
                <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-cyan-500 rounded-xl font-medium">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {shippingModes.map((mode) => (
                    <SelectItem key={mode.value} value={mode.value}>
                      {mode.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Additional Parameters */}
        <div className="space-y-5 p-6 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-white" />
            </div>
            <h3 className="font-bold text-lg text-[#1A202C] font-inter">Business Parameters</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                Insurance <span className="text-xs text-gray-500 font-normal">(% of product value)</span>
              </label>
              <Input
                type="number"
                value={insurancePercentage}
                onChange={(e) => setInsurancePercentage(e.target.value)}
                placeholder="1"
                className="h-12 border-2 border-gray-200 focus:border-yellow-500 rounded-xl font-medium transition-colors"
                step="0.1"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-pink-500"></div>
                Desired Profit Margin <span className="text-pink-600 font-bold">%</span>
              </label>
              <Input
                type="number"
                value={desiredMargin}
                onChange={(e) => setDesiredMargin(e.target.value)}
                placeholder="20"
                className="h-12 border-2 border-gray-200 focus:border-pink-500 rounded-xl font-medium transition-colors"
              />
            </div>
          </div>
        </div>


        {/* Calculate Button */}
        <div className="pt-4">
          <Button
            onClick={calculateImportCost}
            disabled={isCalculating || !productCost || !quantity}
            className="w-full h-14 bg-gradient-to-r from-[#26A887] via-[#2dd4bf] to-[#319795] hover:from-[#228B3C] hover:to-[#2c7a7b] text-white py-4 font-bold text-lg rounded-2xl border-0 transition-all duration-500 transform hover:scale-[1.02] hover:shadow-xl font-inter shadow-lg"
            style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700 }}
          >
            <div className="flex items-center justify-center gap-3">
              {isCalculating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Calculating...
                </>
              ) : (
                <>
                  <Calculator className="w-5 h-5" />
                  Calculate Import Costs
                </>
              )}
            </div>
          </Button>
        </div>

        {/* Results */}
        {calculation && (
          <div className="space-y-4 pt-4 border-t border-gray-200">
            <h3 className="font-semibold text-sm text-gray-700 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Cost Breakdown & Analysis
            </h3>
            
            {/* Cost Breakdown */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 bg-gray-50 rounded">
                <div className="text-muted-foreground">Product Cost</div>
                <div className="font-bold text-lg">{formatCurrency(calculation.productCost)}</div>
              </div>
              <div className="p-3 bg-blue-50 rounded">
                <div className="text-muted-foreground">Shipping Cost</div>
                <div className="font-bold text-lg text-blue-600">{formatCurrency(calculation.shippingCost)}</div>
              </div>
              <div className="p-3 bg-orange-50 rounded">
                <div className="text-muted-foreground">Customs Duty</div>
                <div className="font-bold text-lg text-orange-600">{formatCurrency(calculation.customsDuty)}</div>
              </div>
              <div className="p-3 bg-green-50 rounded">
                <div className="text-muted-foreground">Insurance</div>
                <div className="font-bold text-lg text-green-600">{formatCurrency(calculation.insurance)}</div>
              </div>
            </div>

            {/* Total Costs */}
            <div className="bg-[#F7FAFC] rounded-lg" style={{ padding: '24px' }}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-xs text-[#A0AEC0] font-medium font-inter">Total Landed Cost</div>
                  <div className="font-bold text-xl text-[#1A202C] font-inter">
                    {formatCurrency(calculation.totalLandedCost)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#A0AEC0] font-medium font-inter">Suggested Selling Price</div>
                  <div className="highlight-positive text-xl font-inter" style={{ color: '#26A887', fontWeight: 600 }}>
                    {formatCurrency(calculation.sellingPrice)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#A0AEC0] font-medium font-inter">Profit Per Unit</div>
                  <div className="highlight-positive text-xl font-inter" style={{ color: '#26A887', fontWeight: 600 }}>
                    {formatCurrency(calculation.profitPerUnit)}
                  </div>
                </div>
              </div>
            </div>

            {/* Business Insights */}
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-amber-900 font-inter">Business Insights</div>
                  <div className="text-xs text-amber-800 mt-1 font-inter">
                    • Break-even quantity: {Math.ceil(calculation.totalLandedCost / parseFloat(productCost || "1"))} units
                    • Total investment required: {formatCurrency(calculation.totalLandedCost)}
                    • ROI with {calculation.profitMargin}% margin: {((calculation.profitPerUnit * parseInt(quantity)) / calculation.totalLandedCost * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ImportCostCalculator;