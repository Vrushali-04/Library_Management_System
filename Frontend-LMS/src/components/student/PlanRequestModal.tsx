import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle, Crown, Shield } from "lucide-react";
import { plans as plansApi, membershipRequests } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Plan {
  id: number;
  name: string;
  price: number;
  durationDays: number;
  hasPremiumAccess: boolean;
}

interface PlanRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentPlanId?: number; 
  userId: number;
}

export function PlanRequestModal({ 
  open, 
  onOpenChange, 
  currentPlanId, 
  userId 
}: PlanRequestModalProps) {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<number | null>(null);

  useEffect(() => {
    if (open) {
      loadPlans();
    }
  }, [open]);

  const loadPlans = async () => {
    try {
      setLoading(true);
      const data = await plansApi.getAll();
      setPlans(data);
    } catch (error) {
      toast.error("Failed to load plans");
    } finally {
      setLoading(false);
    }
  };

  const handleRequest = async (plan: Plan) => {
    setSubmitting(plan.id);
    try {
      await membershipRequests.request(userId, plan.id);
      toast.success("Request Submitted", {
        description: `Your request for ${plan.name} has been sent to the Admin.`,
      });
      onOpenChange(false);
    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.message || "Request failed");
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl text-center mb-2">
            Choose Your Membership
          </DialogTitle>
          <DialogDescription className="text-center">
            Unlock premium books and extended borrowing limits.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 py-6">
            {plans.map((plan) => {
              // Simple check: In a real scenario, compare IDs accurately. 
              // Here we highlight if it matches the current plan ID (if passed).
              const isCurrent = plan.id === currentPlanId;
              const isPremium = plan.hasPremiumAccess;

              return (
                <div 
                  key={plan.id}
                  className={cn(
                    "relative flex flex-col p-6 rounded-xl border-2 transition-all hover:shadow-lg",
                    isCurrent ? "border-green-500 bg-green-50/30" : "border-border hover:border-primary/50",
                    isPremium && !isCurrent ? "border-amber-200 bg-amber-50/30" : ""
                  )}
                >
                  {isCurrent && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-600 text-white text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> CURRENT PLAN
                    </div>
                  )}
                  
                  {isPremium && !isCurrent && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1">
                      <Crown className="w-3 h-3" /> BEST VALUE
                    </div>
                  )}

                  <div className="text-center mb-4">
                    <h3 className="font-heading text-xl font-bold text-secondary">{plan.name}</h3>
                    <div className="flex items-baseline justify-center gap-1 mt-2">
                      <span className="text-3xl font-bold text-primary">₹{plan.price}</span>
                      <span className="text-sm text-muted-foreground">/ {plan.durationDays} days</span>
                    </div>
                  </div>

                  <ul className="space-y-3 mb-6 flex-1">
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <span>Borrow up to <strong>{isPremium ? "5" : "2"}</strong> books</span>
                    </li>
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <span>Keep books for <strong>{isPremium ? "14" : "7"}</strong> days</span>
                    </li>
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      {isPremium ? (
                        <Crown className="w-4 h-4 text-amber-500 flex-shrink-0" />
                      ) : (
                        <Shield className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      )}
                      <span className={isPremium ? "font-semibold text-amber-700" : ""}>
                        {isPremium ? "Access Premium Books" : "Standard Access"}
                      </span>
                    </li>
                  </ul>

                  <Button 
                    className={cn(
                      "w-full",
                      isCurrent ? "bg-green-600 hover:bg-green-700" : "btn-gold"
                    )}
                    disabled={isCurrent || submitting !== null}
                    onClick={() => handleRequest(plan)}
                  >
                    {submitting === plan.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isCurrent ? (
                      "Active"
                    ) : (
                      "Request Plan"
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}