
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Check, Sparkles, Loader2 } from "lucide-react";
import { createCheckoutSession } from "@/app/actions/stripe-checkout";

export function UpgradeCard() {
  const [isLoading, setIsLoading] = useState(false);

  const handleUpgrade = async () => {
    setIsLoading(true);
    try {
      await createCheckoutSession();
    } catch (error) {
      console.error("Stripe error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="border-primary/20 bg-primary/5 shadow-none overflow-hidden relative">
      <div className="absolute top-0 right-0 p-4">
        <Sparkles className="w-12 h-12 text-primary/10" />
      </div>
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          Unlock TutorPilot Pro
        </CardTitle>
        <CardDescription>
          Supercharge your learning with advanced AI capabilities.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2 text-sm text-foreground/80">
          <li className="flex items-center gap-2">
            <Check className="w-4 h-4 text-primary" />
            Unlimited lesson plan generation
          </li>
          <li className="flex items-center gap-2">
            <Check className="w-4 h-4 text-primary" />
            Priority AI response times
          </li>
          <li className="flex items-center gap-2">
            <Check className="w-4 h-4 text-primary" />
            Advanced tutor clarification modes
          </li>
        </ul>
        <Button 
          onClick={handleUpgrade} 
          disabled={isLoading}
          className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-11"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            "Upgrade for $19/mo"
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
