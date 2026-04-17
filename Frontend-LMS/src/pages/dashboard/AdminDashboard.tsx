import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Users, BookOpen, Clock, CheckCircle, UserPlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { members, books as bookApi } from "@/lib/api";
import TrafficChart from "./TrafficChart";
import UserDistributionChart from "./UserDistributionChart";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    students: 0,
    librarians: 0,
    books: 0,
    activeLoans: 0,
    pendingCount: 0
  });
  const [loading, setLoading] = useState(true);

  // Fetch Real Data
  const loadData = async () => {
    try {
      const [allUsers, pending, allBooks] = await Promise.all([
        members.getAll(),
        members.getPending(),
        bookApi.getAll()
      ]);

      // Calculate Stats
      const activeStudents = allUsers.filter((u: any) => u.role === 'STUDENT' && u.status === 'APPROVED').length;
      const activeLibrarians = allUsers.filter((u: any) => u.role === 'LIBRARIAN' && u.status === 'APPROVED').length;
      
      // Calculate issued books
      // Adjust this filter based on your exact backend DTO property for status
      const issuedBooks = allBooks.filter((b: any) => b.availability === 'ISSUED' || b.status === 'Issued').length;

      setStats({
        students: activeStudents,
        librarians: activeLibrarians,
        books: allBooks.length,
        activeLoans: issuedBooks,
        pendingCount: pending.length
      });

    } catch (error) {
      console.error(error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
        <DashboardLayout role="admin">
            <div className="flex h-[80vh] items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        </DashboardLayout>
    );
  }

  const statCards = [
    { icon: Users, label: "Total Students", value: stats.students.toString(), color: "from-primary to-gold-dark" },
    { icon: UserPlus, label: "Total Librarians", value: stats.librarians.toString(), color: "from-secondary to-brown-dark" },
    { icon: BookOpen, label: "Total Books", value: stats.books.toString(), color: "from-primary to-gold-dark" },
    { icon: Clock, label: "Pending Approvals", value: stats.pendingCount.toString(), color: "from-secondary to-brown-dark" },
    { icon: CheckCircle, label: "Active Loans", value: stats.activeLoans.toString(), color: "from-primary to-gold-dark" },
  ];

  return (
    <DashboardLayout role="admin">
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-secondary mb-2">Welcome, Admin</h2>
        <p className="text-muted-foreground">System Overview & Analytics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {statCards.map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl p-4 shadow-elegant border border-border/50 hover:shadow-gold transition-all duration-300">
            <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${stat.color} flex items-center justify-center mb-3 shadow-sm`}>
              <stat.icon className="w-5 h-5 text-primary-foreground" />
            </div>
            <p className="text-2xl font-bold text-secondary">{stat.value}</p>
            <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Analytics Grid (Traffic + Distribution) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* Main Traffic Chart - Takes 2/3 width on large screens */}
         <div className="lg:col-span-2">
            <TrafficChart />
         </div>
         
         {/* Circular Distribution Chart - Takes 1/3 width on large screens */}
         <div className="lg:col-span-1">
            <UserDistributionChart issuedCount={0} availableCount={0} />
         </div>
      </div>

    </DashboardLayout>
  );
};

export default AdminDashboard;