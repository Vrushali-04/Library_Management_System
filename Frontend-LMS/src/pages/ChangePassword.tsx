import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Layout from "@/components/layout/Layout";
import { Lock, Eye, EyeOff, ShieldCheck, Loader2 } from "lucide-react";
import { auth } from "@/lib/api";
import Swal from "sweetalert2";

const ChangePassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isFirstLoginFlow, setIsFirstLoginFlow] = useState(false);
  
  const [formData, setFormData] = useState({
    oldPassword: "", 
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    const tokenParam = searchParams.get('token');
    const authToken = localStorage.getItem("token");

    if (tokenParam) {
      // Forgot password flow (future implementation)
    } else if (authToken) {
      setIsFirstLoginFlow(true);
    } else {
       // If no token, redirect to login cleanly
       navigate('/login');
    }
  }, [searchParams, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.newPassword !== formData.confirmPassword) {
      Swal.fire({
        title: "Error",
        text: "Passwords do not match",
        icon: "error",
        confirmButtonColor: "#d33",
      });
      return;
    }
    if (formData.newPassword.length < 8) {
      Swal.fire({
        title: "Weak Password",
        text: "Password must be at least 8 characters long.",
        icon: "warning",
        confirmButtonColor: "#A77B28",
      });
      return;
    }

    setLoading(true);

    try {
      await auth.changePassword({
        // If first login, backend accepts IGNORE_ME to skip old password check
        oldPassword: isFirstLoginFlow ? "IGNORE_ME" : formData.oldPassword, 
        newPassword: formData.newPassword
      });

      await Swal.fire({
        title: "Password Updated!",
        text: "Your password has been changed successfully. You can now access your dashboard.",
        icon: "success",
        confirmButtonColor: "#A77B28",
        confirmButtonText: "Continue to Dashboard"
      });
      
      // Redirect based on Role
      const role = localStorage.getItem("role");
      if (role === "ADMIN") navigate("/dashboard/admin");
      else if (role === "LIBRARIAN") navigate("/dashboard/librarian");
      else navigate("/dashboard/student");

    } catch (error: any) {
      console.error(error);
      Swal.fire({
        title: "Update Failed",
        text: error.response?.data?.error || "Could not update password.",
        icon: "error",
        confirmButtonColor: "#d33",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-[calc(100vh-200px)] flex items-center py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-md mx-auto">
            <div className="bg-white rounded-xl p-8 shadow-elegant animate-fade-in border border-border/40">
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <ShieldCheck className="w-8 h-8 text-primary" />
                </div>
                <h1 className="font-heading text-3xl font-bold text-secondary mb-2">
                  {isFirstLoginFlow ? "Setup Password" : "Change Password"}
                </h1>
                <p className="text-muted-foreground text-base">
                  {isFirstLoginFlow 
                    ? "For security, please set a new permanent password." 
                    : "Update your credentials."}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Only show old password field if NOT first login flow */}
                {!isFirstLoginFlow && (
                  <div className="space-y-2">
                    <Label htmlFor="oldPassword" className="text-lg font-medium text-foreground/80">Current Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        id="oldPassword"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter current password"
                        value={formData.oldPassword}
                        onChange={(e) => setFormData({ ...formData, oldPassword: e.target.value })}
                        className="pl-10 h-12 text-lg"
                        required
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-lg font-medium text-foreground/80">New Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="newPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter new password"
                      value={formData.newPassword}
                      onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                      className="pl-10 pr-10 h-12 text-lg"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-lg font-medium text-foreground/80">Confirm Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="Confirm new password"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      className="pl-10 h-12 text-lg"
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full btn-gold h-12 text-lg font-semibold" disabled={loading}>
                  {loading ? <Loader2 className="animate-spin mr-2"/> : "Update Password"}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ChangePassword;