import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { User, Mail, Phone, Shield, Crown, Loader2, Save, IndianRupee, AlertTriangle, Calendar } from "lucide-react";
import { toast } from "sonner";
import { profiles } from "@/lib/api";
import { PlanRequestModal } from "@/components/student/PlanRequestModal"; // IMPORT

const Profile = () => {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [requestModalOpen, setRequestModalOpen] = useState(false); // NEW STATE
  
  const [profile, setProfile] = useState({
    id: 0,
    name: "",
    email: "",
    phone: "",
    role: "",
    planName: "", 
    planEndDate: "",
    pendingFine: 0
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const userStr = localStorage.getItem("user");
      const roleStr = localStorage.getItem("role") || "student";
      setUserRole(roleStr);

      if (!userStr) {
        window.location.href = "/login";
        return;
      }
      
      const storedUser = JSON.parse(userStr);
      const data = await profiles.getById(storedUser.id);
      setProfile(data);
    } catch (error) {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await profiles.update(profile.id, {
        name: profile.name,
        phone: profile.phone,
      });
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error("Update failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
        <DashboardLayout role={userRole.toLowerCase() as any}>
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role={userRole.toLowerCase() as any}>
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-secondary mb-2">My Profile</h2>
        <p className="text-muted-foreground">Manage your personal information.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Edit Form */}
        <div className="lg:col-span-2">
          <Card className="shadow-elegant">
            <CardHeader>
              <CardTitle>Edit Profile</CardTitle>
              <CardDescription>Update your contact details.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdate} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      id="name" 
                      value={profile.name} 
                      onChange={e => setProfile({...profile, name: e.target.value})}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address (Read-only)</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      id="email" 
                      value={profile.email} 
                      disabled 
                      className="pl-10 bg-muted/50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      id="phone" 
                      value={profile.phone || ""} 
                      onChange={e => setProfile({...profile, phone: e.target.value})}
                      className="pl-10"
                    />
                  </div>
                </div>

                <Button className="btn-gold" disabled={submitting}>
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2"/> : <Save className="w-4 h-4 mr-2"/>}
                    Save Changes
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Status & Plan */}
        <div className="space-y-6">
           
           {/* WALLET / FINE CARD */}
           <Card className={`shadow-sm border-l-4 ${profile.pendingFine > 0 ? "border-l-destructive bg-red-50/50" : "border-l-green-500"}`}>
             <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${profile.pendingFine > 0 ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"}`}>
                        <IndianRupee className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Outstanding Fine</p>
                        <p className={`text-2xl font-bold ${profile.pendingFine > 0 ? "text-destructive" : "text-green-600"}`}>
                            ₹{profile.pendingFine}
                        </p>
                    </div>
                </div>
                {profile.pendingFine > 0 && (
                    <div className="mt-4 text-xs text-red-600 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        Please visit the library counter to clear your dues.
                    </div>
                )}
             </CardContent>
           </Card>

           {/* Role Card */}
           <Card className="shadow-sm border-l-4 border-l-secondary">
             <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center">
                        <Shield className="w-6 h-6 text-secondary" />
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Account Role</p>
                        <p className="text-xl font-bold text-secondary capitalize">{profile.role || "Member"}</p>
                    </div>
                </div>
             </CardContent>
           </Card>

           {/* PLAN CARD */}
           <Card className="shadow-sm border-l-4 border-l-primary bg-gradient-to-br from-white to-orange-50">
             <CardContent className="pt-6">
                <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <Crown className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Current Plan</p>
                        <p className="text-xl font-bold text-primary">
                            {profile.planName}
                        </p>
                    </div>
                </div>
                {profile.planEndDate && (
                    <div className="text-xs text-muted-foreground flex items-center gap-1 mb-4">
                        <Calendar className="w-3 h-3"/> Expires on: {new Date(profile.planEndDate).toLocaleDateString()}
                    </div>
                )}
                
                {/* --- UPDATE: BUTTON TO OPEN MODAL --- */}
                <Button 
                    variant="outline" 
                    className="w-full border-primary/20 text-primary hover:bg-primary/5"
                    onClick={() => setRequestModalOpen(true)}
                >
                    Upgrade / Renew Plan
                </Button>
             </CardContent>
           </Card>
        </div>
      </div>

      {/* --- NEW MODAL COMPONENT --- */}
      <PlanRequestModal 
        open={requestModalOpen} 
        onOpenChange={setRequestModalOpen}
        userId={profile.id}
      />

    </DashboardLayout>
  );
};

export default Profile;