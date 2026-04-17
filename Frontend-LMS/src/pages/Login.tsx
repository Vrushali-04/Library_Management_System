import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Layout from "@/components/layout/Layout";
import loginIllustration from "@/assets/login-illustration.png";
import { Eye, EyeOff, Mail, Lock, Loader2 } from "lucide-react";
import { auth } from "@/lib/api"; 
import Swal from "sweetalert2";

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await auth.login(formData);
      
      if (response.firstLogin) {
          // Await user action
          await Swal.fire({
            title: "First Login Detected",
            text: "Please set a new permanent password to continue.",
            icon: "info",
            confirmButtonText: "Set Password",
            confirmButtonColor: "#A77B28",
            allowOutsideClick: false,
          });
          navigate("/change-password"); 
          return;
      }

      const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
      });
      
      Toast.fire({
        icon: 'success',
        title: `Welcome back, ${response.name}!`
      });
      
      const role = response.role; 
      if (role === "ADMIN") navigate("/dashboard/admin");
      else if (role === "LIBRARIAN") navigate("/dashboard/librarian");
      else navigate("/dashboard/student");

    } catch (error: any) {
      console.error("Login failed", error);
      
      // ERROR ALERT - Strict Modal
      // We await this so execution pauses here
      await Swal.fire({
        title: "Login Failed",
        text: error.response?.data?.error || "Invalid credentials. Please try again.",
        icon: "error",
        confirmButtonText: "Try Again",
        confirmButtonColor: "#d33",
      });
      
      // Only runs after user clicks "Try Again"
      setFormData(prev => ({ ...prev, password: "" }));
      
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-[calc(100vh-140px)] flex items-center py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center max-w-5xl mx-auto">
            
            <div className="hidden lg:flex justify-center animate-float">
              <img 
                src={loginIllustration} 
                alt="Login illustration" 
                className="max-w-md w-full drop-shadow-xl" 
                onError={(e) => (e.currentTarget.style.display = 'none')} 
              />
            </div>

            <div className="bg-white rounded-xl p-8 shadow-elegant animate-fade-in border border-border/40">
              <div className="text-center mb-6">
                <h1 className="font-heading text-3xl font-bold text-secondary mb-1">
                  Welcome Back
                </h1>
                <p className="text-muted-foreground text-base">
                  Sign in to access your library account
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-base font-medium text-foreground/80">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      className="pl-10 h-11 text-base"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="password" className="text-base font-medium text-foreground/80">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                      className="pl-10 pr-10 h-11 text-base"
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

                <div className="flex items-center justify-end">
                  <Link
                    to="/forgot-password" 
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>

                <Button type="submit" className="w-full btn-gold h-12 text-lg font-semibold" disabled={loading}>
                  {loading ? <Loader2 className="animate-spin mr-2" /> : "Login"}
                </Button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-muted-foreground text-sm">
                  New user?{" "}
                  <Link to="/register" className="text-primary font-semibold hover:underline">
                    Register here
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Login;