import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox"; // Import Checkbox
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CreditCard, Plus, Loader2, Calendar, Crown, BookOpen } from "lucide-react";
import { toast } from "sonner";
import { plans } from "@/lib/api";
import { cn } from "@/lib/utils"; // Ensure you have this utility

const AdminPlans = () => {
  const [planList, setPlanList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    durationDays: "",
    hasPremiumAccess: false, // New Field
    maxBooksAllowed: ""      // New Field
  });

  const fetchPlans = async () => {
    try {
      const data = await plans.getAll();
      setPlanList(data);
    } catch (error) {
      toast.error("Failed to load membership plans");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.durationDays) {
      toast.error("Please fill required fields");
      return;
    }

    // --- FRONTEND VALIDATION ---
    const monthlyLimit = parseInt(formData.maxBooksAllowed) || 0;
    if (monthlyLimit < 3) {
        toast.error("Monthly limit must be at least 3 for plans.");
        return;
    }

    setIsSubmitting(true);
    try {
      await plans.add({
        name: formData.name,
        price: parseFloat(formData.price),
        durationDays: parseInt(formData.durationDays),
        // --- SEND NEW FIELDS ---
        hasPremiumAccess: formData.hasPremiumAccess,
        maxBooksAllowed: monthlyLimit // Send verified number
      });
      
      toast.success("Membership Plan Created!");
      setFormData({ name: "", price: "", durationDays: "", hasPremiumAccess: false, maxBooksAllowed: "" });
      fetchPlans(); 

    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to create plan");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout role="admin">
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-secondary mb-2 flex items-center gap-2">
          <CreditCard className="w-6 h-6 text-primary" />
          Membership Plans
        </h2>
        <p className="text-muted-foreground">Manage subscription plans and access levels.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Create Plan Form */}
        <div className="lg:col-span-1">
          <Card className="shadow-elegant border-t-4 border-t-primary h-fit">
            <CardHeader>
              <CardTitle>Create New Plan</CardTitle>
              <CardDescription>Define tier details and privileges.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Plan Name</Label>
                  <Input 
                    id="name" 
                    placeholder="e.g. Gold Membership" 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                    <Label htmlFor="price">Price (₹)</Label>
                    <Input 
                        id="price" 
                        type="number" 
                        placeholder="999" 
                        value={formData.price}
                        onChange={e => setFormData({...formData, price: e.target.value})}
                    />
                    </div>

                    <div className="space-y-2">
                    <Label htmlFor="days">Duration (Days)</Label>
                    <Input 
                        id="days" 
                        type="number" 
                        placeholder="365" 
                        value={formData.durationDays}
                        onChange={e => setFormData({...formData, durationDays: e.target.value})}
                    />
                    </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxBooks">Monthly Book Limit</Label> {/* CHANGED LABEL */}
                  <Input 
                    id="maxBooks" 
                    type="number" 
                    placeholder="e.g. 5" 
                    value={formData.maxBooksAllowed}
                    onChange={e => setFormData({...formData, maxBooksAllowed: e.target.value})}
                  />
                  <p className="text-xs text-muted-foreground">Total books allowed per month (Min 3).</p>
                </div>

                {/* --- PREMIUM CHECKBOX --- */}
                <div className="flex items-start space-x-3 border p-3 rounded-md bg-amber-50 border-amber-100">
                    <Checkbox 
                        id="hasPremium" 
                        checked={formData.hasPremiumAccess}
                        onCheckedChange={(checked) => setFormData({...formData, hasPremiumAccess: checked as boolean})}
                        className="data-[state=checked]:bg-amber-500 border-amber-300 mt-1"
                    />
                    <div className="grid gap-1.5 leading-none">
                        <Label htmlFor="hasPremium" className="font-semibold text-amber-800 cursor-pointer">
                            Include Premium Access?
                        </Label>
                        <p className="text-xs text-muted-foreground">
                            Allows borrowing books marked as "Premium".
                        </p>
                    </div>
                </div>

                <Button className="w-full btn-gold" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin"/> : <><Plus className="w-4 h-4 mr-2"/> Create Plan</>}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Existing Plans List */}
        <div className="lg:col-span-2">
           <div className="bg-white rounded-xl shadow-elegant p-6 min-h-[400px] border border-border">
              <h3 className="text-lg font-bold text-secondary mb-4">Active Plans</h3>
              
              {loading ? (
                 <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                 </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   {planList.map((plan) => (
                      <div 
                        key={plan.id} 
                        className={cn(
                            "border rounded-xl p-5 hover:shadow-md transition-shadow relative overflow-hidden group",
                            plan.hasPremiumAccess ? "bg-gradient-to-br from-white to-amber-50 border-amber-200" : "bg-card border-border"
                        )}
                      >
                         {/* Premium Badge */}
                         {plan.hasPremiumAccess && (
                             <div className="absolute top-0 right-0 bg-amber-100 text-amber-700 text-[10px] font-bold px-3 py-1 rounded-bl-lg border-b border-l border-amber-200">
                                 PREMIUM
                             </div>
                         )}
                         
                         <div className="mb-3">
                             <h4 className={cn("text-xl font-bold mb-1", plan.hasPremiumAccess ? "text-amber-900" : "text-primary")}>
                                 {plan.name}
                             </h4>
                             <div className="flex items-baseline gap-1">
                                <span className="text-2xl font-bold text-secondary">₹{plan.price}</span>
                                <span className="text-sm text-muted-foreground">/ {plan.durationDays} days</span>
                             </div>
                         </div>
                         
                         <div className="space-y-2">
                             <div className="flex items-center gap-2 text-sm text-muted-foreground bg-white/60 p-2 rounded border border-border/50">
                                <BookOpen className="w-4 h-4 text-primary" />
                                <span>Quota: <strong>{plan.maxBooksAllowed || 2} Books/Mo</strong></span> {/* CHANGED DISPLAY */}
                             </div>
                             
                             <div className="flex items-center gap-2 text-sm text-muted-foreground bg-white/60 p-2 rounded border border-border/50">
                                {plan.hasPremiumAccess ? <Crown className="w-4 h-4 text-amber-500" /> : <Calendar className="w-4 h-4 text-slate-400" />}
                                <span>{plan.hasPremiumAccess ? "Full Catalog Access" : "Standard Catalog"}</span>
                             </div>
                         </div>
                      </div>
                   ))}
                   
                   {planList.length === 0 && (
                      <div className="col-span-full text-center py-12 text-muted-foreground bg-slate-50 rounded-lg border border-dashed">
                         <CreditCard className="w-12 h-12 mx-auto mb-2 text-slate-300"/>
                         <p>No membership plans found.</p>
                      </div>
                   )}
                </div>
              )}
           </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default AdminPlans;