import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Book, Clock, CheckCircle, Search, BookOpen, AlertTriangle, BookPlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "react-router-dom";
import { useLoans } from "@/hooks/useLoans";
import { BookRequestModal } from "@/components/student/BookRequestModal";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const StudentDashboard = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  
  // Use the custom hook to fetch REAL data
  const { loans, history, submitRequest, isLoading } = useLoans();
  
  const [requestModalOpen, setRequestModalOpen] = useState(false);

  // --- Calculate Real Stats ---
  const activeLoansCount = loans.length;
  const returnedCount = history.length;
  // "Due Soon" = Active loans where due date is within 3 days
  const dueSoonCount = loans.filter(l => {
    const today = new Date();
    const due = new Date(l.dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    return diffDays >= 0 && diffDays <= 3;
  }).length;

  const stats = [
    { icon: Book, label: "Active Loans", value: activeLoansCount.toString(), color: "from-primary to-gold-dark" },
    { icon: Clock, label: "Due Soon", value: dueSoonCount.toString(), color: "from-secondary to-brown-dark" },
    { icon: CheckCircle, label: "Total Returned", value: returnedCount.toString(), color: "from-primary to-gold-dark" },
  ];

  const handleSubmitRequest = async (request: any) => {
    const result = await submitRequest(request);
    if (result.success) {
      toast.success("Request Submitted!", {
        description: "You will be notified when the book becomes available.",
      });
      setRequestModalOpen(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
      e.preventDefault();
      // Redirect to search page with query logic if needed, 
      // for now just go to the page
      navigate("/dashboard/student/search");
  };

  if (isLoading) {
      return (
          <DashboardLayout role="student">
              <div className="flex h-screen items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary"/>
              </div>
          </DashboardLayout>
      );
  }

  return (
    <DashboardLayout role="student">
      


      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl p-4 shadow-elegant border border-border">
            <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${stat.color} flex items-center justify-center mb-3 shadow-sm`}>
              <stat.icon className="w-5 h-5 text-primary-foreground" />
            </div>
            <p className="text-3xl font-bold text-secondary">{stat.value}</p>
            <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Link to="/dashboard/student/search">
           <Button variant="outline" className="w-full h-12 border-primary/20 hover:bg-primary/5 hover:text-primary">
             <Search className="w-4 h-4 mr-2"/> Browse Books
           </Button>
        </Link>
        <Link to="/dashboard/student/books">
           <Button variant="outline" className="w-full h-12 border-primary/20 hover:bg-primary/5 hover:text-primary">
             <BookOpen className="w-4 h-4 mr-2"/> My Books
           </Button>
        </Link>
        <Button 
            variant="outline" 
            className="w-full h-12 border-primary/20 hover:bg-primary/5 hover:text-primary"
            onClick={() => setRequestModalOpen(true)}
        >
            <BookPlus className="w-4 h-4 mr-2" /> Request Book
        </Button>
        <Link to="/dashboard/student/profile">
           <Button variant="outline" className="w-full h-12 border-primary/20 hover:bg-primary/5 hover:text-primary">
             My Profile
           </Button>
        </Link>
      </div>

      {/* Current Books Preview */}
      <div className="grid grid-cols-1 gap-6">
        <Card className="shadow-elegant border-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
             <CardTitle className="text-lg font-heading text-secondary">Your Active Loans</CardTitle>
             <Link to="/dashboard/student/books" className="text-sm text-primary hover:underline">View All</Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {loans.slice(0, 3).map((loan) => (
                <div key={loan.id} className="flex items-center gap-4 p-3 bg-muted/30 rounded-lg border border-border/50">
                  <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center flex-shrink-0 shadow-sm">
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-secondary truncate">{loan.bookTitle}</p>
                    <p className="text-sm text-muted-foreground truncate">{loan.bookAuthor}</p>
                  </div>
                  <div className="text-right">
                     <p className="text-xs text-muted-foreground">Due Date</p>
                     <p className={`text-sm font-medium ${
                        new Date(loan.dueDate) < new Date() ? "text-destructive" : "text-green-600"
                     }`}>
                        {new Date(loan.dueDate).toLocaleDateString()}
                     </p>
                  </div>
                </div>
              ))}
              {loans.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  You don't have any active loans right now.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Book Request Modal */}
      <BookRequestModal
        open={requestModalOpen}
        onOpenChange={setRequestModalOpen}
        onSubmit={handleSubmitRequest}
        isLoading={isLoading}
      />
    </DashboardLayout>
  );
};

export default StudentDashboard;