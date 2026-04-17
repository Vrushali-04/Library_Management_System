import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Layout from "@/components/layout/Layout";
import { Clock, Mail, CheckCircle } from "lucide-react";

const PendingApproval = () => {
  return (
    <Layout>
      <div className="min-h-[calc(100vh-200px)] flex items-center py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-lg mx-auto">
            <div className="bg-white rounded-xl p-8 shadow-elegant text-center animate-fade-in">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <Clock className="w-10 h-10 text-primary" />
              </div>
              <h1 className="font-heading text-3xl font-bold text-secondary mb-4">
                Registration Pending
              </h1>
              <p className="text-muted-foreground mb-6">
                Your registration has been submitted successfully and is awaiting admin approval.
              </p>

              <div className="bg-card rounded-lg p-6 text-left mb-6">
                <h3 className="font-semibold text-secondary mb-4">What happens next?</h3>
                <ul className="space-y-4">
                  <li className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-primary">1</span>
                    </div>
                    <p className="text-muted-foreground text-sm">
                      Admin will review your registration details
                    </p>
                  </li>
                  <li className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-primary">2</span>
                    </div>
                    <p className="text-muted-foreground text-sm">
                      Upon approval, you'll receive a temporary password via email
                    </p>
                  </li>
                  <li className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-primary">3</span>
                    </div>
                    <p className="text-muted-foreground text-sm">
                      Login with the temporary password and set your new password
                    </p>
                  </li>
                </ul>
              </div>

              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-6">
                <Mail className="w-4 h-4" />
                <span>Check your email for updates</span>
              </div>

              <Link to="/login">
                <Button className="btn-gold w-full">
                  Go to Login
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PendingApproval;
