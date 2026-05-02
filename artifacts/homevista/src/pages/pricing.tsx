import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@clerk/react";
import { Check, Zap, Crown, Building2, Star, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useGetMySubscription, useUpsertSubscription } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: 0,
    priceLabel: "₹0",
    period: "forever",
    description: "Perfect to get started with listing your first property.",
    icon: Building2,
    color: "text-slate-600",
    badgeColor: "bg-slate-100 text-slate-700",
    buttonVariant: "outline" as const,
    features: [
      "Up to 3 property listings",
      "Basic property details",
      "Contact form for enquiries",
      "Standard search visibility",
      "Email support",
    ],
    limitations: [
      "No featured placement",
      "No verified badge",
      "No analytics",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: 99900,
    priceLabel: "₹999",
    period: "per month",
    description: "For active sellers and agents who need more reach.",
    icon: Zap,
    color: "text-blue-600",
    badgeColor: "bg-blue-100 text-blue-700",
    buttonVariant: "default" as const,
    highlighted: true,
    features: [
      "Up to 15 property listings",
      "Featured placement in search",
      "Verified seller badge",
      "Priority in search results",
      "Enquiry analytics dashboard",
      "Priority email & chat support",
    ],
    limitations: [],
  },
  {
    id: "premium",
    name: "Premium",
    price: 249900,
    priceLabel: "₹2,499",
    period: "per month",
    description: "For brokers and developers with a large portfolio.",
    icon: Crown,
    color: "text-amber-600",
    badgeColor: "bg-amber-100 text-amber-700",
    buttonVariant: "default" as const,
    features: [
      "Unlimited property listings",
      "Top placement in all searches",
      "Verified developer badge",
      "Advanced analytics & reports",
      "Dedicated account manager",
      "Featured on home page",
      "Custom branding on listings",
      "API access for bulk uploads",
    ],
    limitations: [],
  },
] as const;

type PlanId = "free" | "pro" | "premium";

const PLAN_ORDER: PlanId[] = ["free", "pro", "premium"];

function isPlanUpgrade(current: PlanId, target: PlanId) {
  return PLAN_ORDER.indexOf(target) > PLAN_ORDER.indexOf(current);
}

function isPlanDowngrade(current: PlanId, target: PlanId) {
  return PLAN_ORDER.indexOf(target) < PLAN_ORDER.indexOf(current);
}

export default function Pricing() {
  const { isSignedIn } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState<PlanId | null>(null);

  const { data: subscription, refetch } = useGetMySubscription({
    query: { enabled: !!isSignedIn },
  });

  const { mutateAsync: upsertSubscription } = useUpsertSubscription();

  const currentPlan = (subscription?.plan ?? "free") as PlanId;

  async function handleSelect(planId: PlanId) {
    if (!isSignedIn) {
      setLocation("/sign-in");
      return;
    }
    if (planId === currentPlan) return;

    setLoading(planId);
    try {
      await upsertSubscription({ data: { plan: planId } });
      await refetch();
      toast({
        title: isPlanUpgrade(currentPlan, planId)
          ? `Upgraded to ${planId.charAt(0).toUpperCase() + planId.slice(1)}!`
          : `Switched to ${planId.charAt(0).toUpperCase() + planId.slice(1)}`,
        description: isPlanUpgrade(currentPlan, planId)
          ? "Your new plan is now active. Enjoy the new features!"
          : "Your plan has been updated successfully.",
      });
    } catch {
      toast({
        title: "Something went wrong",
        description: "Could not update your plan. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
      <div className="container max-w-6xl py-16 px-4">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-4">
            <Sparkles className="h-4 w-4" />
            Simple, transparent pricing
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mb-4">
            Choose the plan that fits you
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Whether you're a homeowner or a professional broker, we have a plan that helps you reach the right buyers and renters.
          </p>

          {isSignedIn && subscription && (
            <div className="mt-6 inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 rounded-lg px-4 py-2 text-sm font-medium">
              <Check className="h-4 w-4" />
              You are currently on the{" "}
              <span className="font-bold capitalize">{currentPlan}</span> plan
            </div>
          )}
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            const isCurrent = isSignedIn && currentPlan === plan.id;
            const isUpgrade = isSignedIn && isPlanUpgrade(currentPlan, plan.id as PlanId);
            const isDowngrade = isSignedIn && isPlanDowngrade(currentPlan, plan.id as PlanId);
            const isLoadingThis = loading === plan.id;

            let buttonLabel = "Get started";
            if (!isSignedIn) buttonLabel = "Sign in to get started";
            else if (isCurrent) buttonLabel = "Current plan";
            else if (isUpgrade) buttonLabel = `Upgrade to ${plan.name}`;
            else if (isDowngrade) buttonLabel = `Switch to ${plan.name}`;

            return (
              <Card
                key={plan.id}
                className={cn(
                  "relative flex flex-col border transition-all duration-200",
                  plan.highlighted
                    ? "border-primary shadow-lg shadow-primary/10 scale-[1.02]"
                    : "border-border hover:border-primary/40 hover:shadow-md",
                  isCurrent && "ring-2 ring-primary ring-offset-2",
                )}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground px-3 py-0.5 text-xs font-semibold shadow-sm">
                      <Star className="h-3 w-3 mr-1 fill-current" />
                      Most Popular
                    </Badge>
                  </div>
                )}
                {isCurrent && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <Badge className="bg-emerald-600 text-white px-3 py-0.5 text-xs font-semibold shadow-sm">
                      <Check className="h-3 w-3 mr-1" />
                      Current Plan
                    </Badge>
                  </div>
                )}

                <CardHeader className="pt-8 pb-4">
                  <div className={cn("flex items-center gap-2 mb-2", plan.color)}>
                    <Icon className="h-6 w-6" />
                    <span className="text-lg font-bold">{plan.name}</span>
                  </div>
                  <div className="flex items-baseline gap-1 mb-1">
                    <span className="text-4xl font-extrabold text-slate-900 dark:text-slate-50">
                      {plan.priceLabel}
                    </span>
                    {plan.price > 0 && (
                      <span className="text-muted-foreground text-sm">/{plan.period}</span>
                    )}
                    {plan.price === 0 && (
                      <span className="text-muted-foreground text-sm">{plan.period}</span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{plan.description}</p>
                </CardHeader>

                <CardContent className="flex-1 pb-4">
                  <ul className="space-y-2.5">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="text-slate-700 dark:text-slate-300">{feature}</span>
                      </li>
                    ))}
                    {plan.limitations.map((limitation) => (
                      <li key={limitation} className="flex items-start gap-2 text-sm opacity-50">
                        <span className="h-4 w-4 shrink-0 mt-0.5 flex items-center justify-center text-slate-400">
                          —
                        </span>
                        <span className="text-slate-500 line-through">{limitation}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter className="pt-2 pb-6">
                  <Button
                    variant={isCurrent ? "outline" : plan.buttonVariant}
                    className={cn(
                      "w-full font-semibold",
                      plan.highlighted && !isCurrent && "bg-primary hover:bg-primary/90",
                    )}
                    disabled={isCurrent || isLoadingThis}
                    onClick={() => handleSelect(plan.id as PlanId)}
                  >
                    {isLoadingThis ? (
                      <span className="flex items-center gap-2">
                        <span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
                        Processing…
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5">
                        {buttonLabel}
                        {!isCurrent && <ArrowRight className="h-4 w-4" />}
                      </span>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {/* FAQ / trust section */}
        <div className="mt-16 text-center text-sm text-muted-foreground">
          <p>
            All paid plans include a <span className="font-semibold text-slate-700 dark:text-slate-300">30-day money-back guarantee</span>.
            Cancel anytime, no questions asked.
          </p>
          <p className="mt-1">
            Prices are in Indian Rupees and include GST. Need a custom plan?{" "}
            <a href="mailto:support@homevista.in" className="text-primary hover:underline font-medium">
              Contact us
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
