import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Crown, Shield, CheckCircle, Loader2, Calendar, AlertTriangle, Clock, Lock } from "lucide-react";
import { toast } from "sonner";
import { profiles, plans as plansApi, membershipRequests } from "@/lib/api";
import { cn } from "@/lib/utils";

const StudentMembership = () => {
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState<any[]>([]);
  const [currentPlan, setCurrentPlan] = useState<any>(null);
  const [pendingRequestPlanId, setPendingRequestPlanId] = useState<number | null>(null);

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const userStr = localStorage.getItem("user");
      if (!userStr) return;
      const user = JSON.parse(userStr);

      const [profileData, plansData, myRequests] = await Promise.all([
          profiles.getById(user.id),
          plansApi.getAll(),
          membershipRequests.getMyHistory(user.id)
      ]);

      setCurrentPlan({
        name: profileData.planName,
        endDate: profileData.planEndDate,
      });

      const activeRequest = myRequests.find((r: any) => r.status === 'PENDING');
      if (activeRequest) {
          setPendingRequestPlanId(activeRequest.plan.id);
      } else {
          setPendingRequestPlanId(null);
      }

      setPlans(plansData);

    } catch (error) {
      toast.error("Failed to load details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, []);

  const handleRequestPlan = async (planId: number, planName: string) => {
    const userStr = localStorage.getItem("user");
    if (!userStr) return;
    const user = JSON.parse(userStr);

    try {
      await membershipRequests.request(user.id, planId);
      toast.success("Request Submitted", { description: `Request for ${planName} sent.` });
      fetchDetails();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Request failed");
    }
  };

  if (loading) {
    return (
      <DashboardLayout role="student">
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  // --- STATUS LOGIC ---
  const isExpired = currentPlan?.endDate && new Date(currentPlan.endDate) < new Date();
  const hasPlan = currentPlan?.name && currentPlan.name !== "No Active Plan";
  
  // New Check: Do they have a valid, running plan?
  const hasActivePlan = hasPlan && !isExpired;

  return (
    <DashboardLayout role="student">
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-secondary mb-2">Membership & Plans</h2>
        <p className="text-muted-foreground">Manage your subscription and unlock premium library access.</p>
      </div>

      {/* --- ALERTS --- */}
      <div className="space-y-4 mb-6">
        {pendingRequestPlanId !== null && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-center gap-3 text-amber-800 animate-in fade-in">
                <Clock className="w-5 h-5 text-amber-600 animate-pulse" />
                <div>
                    <span className="font-bold">Request Pending:</span> Awaiting Admin approval. You cannot make further requests.
                </div>
            </div>
        )}
        
        {/* NEW INFO BOX: Only show if user has active plan and no pending requests */}
        {hasActivePlan && pendingRequestPlanId === null && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center gap-3 text-blue-800 animate-in fade-in">
                <Lock className="w-5 h-5 text-blue-600" />
                <div>
                    <span className="font-bold">Active Subscription:</span> You currently have an active plan. You must wait until it expires to request a different one.
                </div>
            </div>
        )}
      </div>

      {/* --- CURRENT STATUS --- */}
      <div className="mb-10">
        <h3 className="text-lg font-bold text-secondary mb-4">Current Status</h3>
        <Card className={cn("border-l-4 shadow-sm", 
            !hasPlan ? "border-l-slate-300" : isExpired ? "border-l-destructive bg-red-50/20" : "border-l-green-500 bg-green-50/20"
        )}>
          <CardContent className="pt-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
                <div className={cn("w-14 h-14 rounded-full flex items-center justify-center", 
                    !hasPlan ? "bg-slate-100 text-slate-400" : "bg-white shadow-sm text-primary"
                )}>
                    {hasPlan ? <Crown className="w-8 h-8" /> : <Shield className="w-8 h-8" />}
                </div>
                <div>
                    <p className="text-sm text-muted-foreground uppercase tracking-wider font-bold">Active Plan</p>
                    <h2 className="text-2xl font-bold text-secondary">{currentPlan?.name || "No Active Plan"}</h2>
                    {hasPlan && (
                        <div className="flex items-center gap-2 mt-1 text-sm">
                            {isExpired ? (
                                <span className="text-destructive flex items-center gap-1 font-medium"><AlertTriangle className="w-4 h-4"/> Expired</span>
                            ) : (
                                <span className="text-green-600 flex items-center gap-1 font-medium"><Calendar className="w-4 h-4"/> Active until {new Date(currentPlan.endDate).toLocaleDateString()}</span>
                            )}
                        </div>
                    )}
                </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* --- PLANS GRID --- */}
      <div>
        <h3 className="text-lg font-bold text-secondary mb-4">Available Plans</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {plans.map((plan) => {
                const isPremium = plan.hasPremiumAccess;
                const isCurrent = currentPlan?.name === plan.name;
                const isPendingThis = pendingRequestPlanId === plan.id;
                
                // --- UPDATED DISABLE LOGIC ---
                // Disable if:
                // 1. It is the current plan
                // 2. OR There is a pending request anywhere
                // 3. OR The user has an active (non-expired) plan
                const isDisabled = isCurrent || pendingRequestPlanId !== null || hasActivePlan;

                return (
                    <Card key={plan.id} className={cn("relative transition-all", isPremium ? "border-amber-200" : "border-border")}>
                        {isPremium && <div className="absolute top-0 right-0 bg-amber-100 text-amber-700 text-[10px] font-bold px-3 py-1 rounded-bl-lg">PREMIUM</div>}
                        
                        <CardHeader className="text-center pb-2">
                            <CardTitle className="text-xl text-secondary">{plan.name}</CardTitle>
                            <div className="flex items-baseline justify-center gap-1 mt-2">
                                <span className="text-3xl font-bold text-primary">₹{plan.price}</span>
                                <span className="text-sm text-muted-foreground">/ {plan.durationDays} days</span>
                            </div>
                        </CardHeader>
                        
                        <CardContent>
                            <ul className="space-y-3 mb-6">
                                <li className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                    <span>{plan.maxBooksAllowed || 2} Books allowed</span>
                                </li>
                                <li className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                    <span>{isPremium ? "Full Access" : "Standard Access"}</span>
                                </li>
                            </ul>

                            <Button 
                                className={cn("w-full", isPremium && !isDisabled ? "btn-gold" : "bg-secondary")}
                                disabled={isDisabled}
                                onClick={() => handleRequestPlan(plan.id, plan.name)}
                            >
                                {isPendingThis ? (
                                    <><Clock className="w-4 h-4 mr-2" /> Pending Approval</>
                                ) : isCurrent ? (
                                    "Current Plan"
                                ) : hasActivePlan ? (
                                    "Plan Active" // Text changed to indicate why it's disabled
                                ) : pendingRequestPlanId ? (
                                    "Request Locked" 
                                ) : (
                                    "Request Plan"
                                )}
                            </Button>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentMembership;