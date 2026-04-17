import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Layout from "@/components/layout/Layout";
import { User, Mail, Phone, Loader2, Upload } from "lucide-react";
import { auth } from "@/lib/api";
import Swal from "sweetalert2";

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'student' | 'librarian'>('student');
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const [idProofFile, setIdProofFile] = useState<File | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setIdProofFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!idProofFile) {
      Swal.fire({
        title: "Missing ID Proof",
        text: `${activeTab === 'student' ? 'Students' : 'Librarians'} must upload an ID Proof to register.`,
        icon: "warning",
        confirmButtonColor: "#A77B28",
      });
      return;
    }

    setLoading(true);

    try {
      const payload = new FormData();
      
      const requestDto = {
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email,
        phone: formData.phone,
        role: activeTab === 'student' ? 'STUDENT' : 'LIBRARIAN'
      };

      payload.append(
        "data", 
        new Blob([JSON.stringify(requestDto)], { type: "application/json" })
      );

      payload.append("idProof", idProofFile);

      await auth.register(payload);

      // SUCCESS: Wait for user to click OK before moving
      Swal.fire({
        title: "Registration Submitted!",
        text: "Your account is pending approval. You will receive login credentials via email once approved.",
        icon: "success",
        confirmButtonText: "Go to Login",
        confirmButtonColor: "#A77B28",
        allowOutsideClick: false,
      }).then((result) => {
        if (result.isConfirmed) {
          navigate("/login");
        }
      });

    } catch (error: any) {
      console.error(error);
      Swal.fire({
        title: "Registration Failed",
        text: error.response?.data?.error || "Something went wrong.",
        icon: "error",
        confirmButtonColor: "#d33",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="py-8 container mx-auto px-4 flex items-center justify-center min-h-[calc(100vh-80px)]">
        <div className="w-full max-w-2xl bg-white rounded-xl shadow-elegant p-6 animate-fade-in border border-border/40">
          <div className="text-center mb-6">
            <h1 className="font-heading text-3xl font-bold text-secondary mb-1">Create Account</h1>
            <p className="text-muted-foreground text-base">Join SmartLib today. Approval required.</p>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-6 bg-muted p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('student')}
              className={`py-2 px-4 rounded-md text-base font-medium transition-all duration-200 ${
                activeTab === 'student' 
                  ? 'bg-white text-primary shadow-sm' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('librarian')}
              className={`py-2 px-4 rounded-md text-base font-medium transition-all duration-200 ${
                activeTab === 'librarian' 
                  ? 'bg-white text-primary shadow-sm' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Librarian
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="firstName" className="text-base font-medium text-foreground/80">First Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    id="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="pl-10 h-11 text-base" 
                    required 
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lastName" className="text-base font-medium text-foreground/80">Last Name</Label>
                <Input 
                  id="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className="h-11 text-base"
                  required 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-base font-medium text-foreground/80">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="pl-10 h-11 text-base" 
                    required 
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone" className="text-base font-medium text-foreground/80">Phone</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    id="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="pl-10 h-11 text-base" 
                    required 
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <Label htmlFor="idProof" className="text-base font-medium text-foreground/80">
                ID Proof <span className="text-muted-foreground text-sm font-normal">(Required)</span>
              </Label>
              <div className="flex items-center gap-3">
                 <div className="relative flex-1">
                    <Input 
                        id="idProof"
                        type="file" 
                        accept=".pdf,.jpg,.png,.jpeg"
                        onChange={handleFileChange}
                        className="cursor-pointer file:text-foreground file:font-medium h-11 pt-2"
                        required
                    />
                 </div>
                 <div className="w-11 h-11 bg-muted rounded flex items-center justify-center">
                    <Upload className="w-5 h-5 text-muted-foreground" />
                 </div>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Max file size: 2MB</p>
            </div>

            <Button type="submit" className="w-full btn-gold h-12 text-lg font-semibold mt-2" disabled={loading}>
              {loading ? <Loader2 className="animate-spin mr-2" /> : "Submit Registration"}
            </Button>

            <div className="text-center pt-2">
              <p className="text-muted-foreground text-sm">
                Already have an account? <Link to="/login" className="text-primary font-semibold hover:underline">Login here</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default Register;