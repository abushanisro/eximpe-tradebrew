import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, AlertTriangle, CheckCircle } from "lucide-react";

const news = [
  {
    severity: "critical",
    icon: "",
    title: "US Tariff Impact - 50% Total Duties Now Active",
    description:
      "Additional 25% US tariffs on Indian goods took effect August 27, bringing total duties to 50%. $48.2B in exports at risk, particularly textiles, gems, leather goods. Markets react with Sensex -693 pts, Nifty below 24,600.",
  },
  {
    severity: "warning",
    icon: "",
    title: "India-China Diplomatic Signals",
    description:
      "Modi's Japan visit precedes potential China engagement as Xi's letter indicates Beijing's renewed interest in India ties amid US pressure. Trade normalization talks gaining momentum.",
  },
  {
    severity: "positive",
    icon: "",
    title: "Russia Energy Trade Resilient",
    description:
      "India-Russia bilateral trade hits record $66.71B for FY25. Russian oil comprises 35% of India's crude imports, saving $17B since 2022 despite US pressure tactics.",
  },
];

const TradeNews = () => {
  return (
    <Card className="shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <span className="text-xl"></span>
          </div>
          <CardTitle className="text-xl">Yesterday's Key Trade Developments</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {news.map((item, index) => (
          <div
            key={index}
            className={`p-5 rounded-lg border-l-4 ${
              item.severity === "critical"
                ? "bg-red-50 border-red-500"
                : item.severity === "warning"
                ? "bg-amber-50 border-amber-500"
                : "bg-emerald-50 border-emerald-500"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="text-2xl mt-1">{item.icon}</div>
              <div className="flex-1">
                <h3 className="font-bold text-lg mb-2 flex items-center gap-2 text-foreground">
                  {item.title}
                  {item.severity === "critical" && <AlertCircle className="w-5 h-5 text-red-600" />}
                  {item.severity === "warning" && <AlertTriangle className="w-5 h-5 text-amber-600" />}
                  {item.severity === "positive" && <CheckCircle className="w-5 h-5 text-emerald-600" />}
                </h3>
                <p className="text-muted-foreground leading-relaxed">{item.description}</p>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default TradeNews;
