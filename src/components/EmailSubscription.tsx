import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, CheckCircle, AlertCircle } from "lucide-react";

const EmailSubscription = () => {
  const [email, setEmail] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<"idle" | "success" | "error">("idle");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !isValidEmail(email)) {
      setSubscriptionStatus("error");
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Simulate API call - replace with your actual subscription API
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setSubscriptionStatus("success");
      setEmail("");
    } catch (error) {
      setSubscriptionStatus("error");
    } finally {
      setIsSubmitting(false);
    }

    // Reset status after 3 seconds
    setTimeout(() => setSubscriptionStatus("idle"), 3000);
  };

  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  return (
    <Card className="shadow-lg bg-gradient-to-r from-[#F7FAFC] to-white border border-[#26A887]/20">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#26A887] to-[#319795] flex items-center justify-center shadow-md">
            <Mail className="w-5 h-5 text-white" />
          </div>
          <CardTitle className="text-xl text-[#1A202C] font-bold font-inter">Daily Trade Brew Newsletter</CardTitle>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="text-sm text-blue-800">
          Get the latest trade intelligence, currency updates, and market insights delivered to your inbox every morning at 7:00 AM IST.
        </div>

        {subscriptionStatus === "success" ? (
          <div className="p-4 rounded-lg bg-green-100 border border-green-200">
            <div className="flex items-center gap-2 text-green-800">
              <CheckCircle className="w-5 h-5" />
              <span className="font-semibold">Successfully Subscribed!</span>
            </div>
            <p className="text-sm text-green-700 mt-1">
              You'll receive your first Trade Brew newsletter tomorrow morning. Welcome aboard!
            </p>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubscribe} className="space-y-3">
              <div className="flex gap-2">
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1"
                  required
                />
                <Button
                  type="submit"
                  disabled={isSubmitting || !email}
                  className="bg-gradient-to-r from-[#26A887] to-[#319795] hover:opacity-90 text-white px-6 font-bold rounded border-0 transition-all duration-300"
                  style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700 }}
                >
                  {isSubmitting ? "Subscribing..." : "Subscribe"}
                </Button>
              </div>
              
              {subscriptionStatus === "error" && (
                <div className="flex items-center gap-2 text-red-600 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  <span>Please enter a valid email address</span>
                </div>
              )}
            </form>

            <div className="text-xs text-blue-600 space-y-1">
              <div className="flex items-center gap-2">
                <span></span>
                <span>Daily newsletter with market insights</span>
              </div>
              <div className="flex items-center gap-2">
                <span></span>
                <span>Currency rates and trade finance updates</span>
              </div>
              <div className="flex items-center gap-2">
                <span></span>
                <span>No spam. Unsubscribe anytime.</span>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default EmailSubscription;