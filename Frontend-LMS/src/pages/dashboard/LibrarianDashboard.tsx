import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Book, Users, Clock, AlertTriangle, TrendingUp, CheckCircle, ArrowUpRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { books as booksApi } from "@/lib/api";
import { toast } from "sonner";

const LibrarianDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBooks: 0,
    issuedBooks: 0,
    availableBooks: 0,
    overdueBooks: 0 // Cannot calculate without dueDate in BookResponse DTO
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const allBooks = await booksApi.getAll();
        
        // Calculate Stats from Real Data
        const total = allBooks.length;
        const issued = allBooks.filter((b: any) => b.status === "Issued").length;
        const available = total - issued;

        setStats({
            totalBooks: total,
            issuedBooks: issued,
            availableBooks: available,
            overdueBooks: 0 // Placeholder until backend updates DTO
        });
      } catch (error) {
        console.error(error);
        toast.error("Failed to load dashboard stats");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    { icon: Book, label: "Total Inventory", value: stats.totalBooks.toString(), trend: "up", color: "from-primary to-gold-dark" },
    { icon: CheckCircle, label: "Available", value: stats.availableBooks.toString(), trend: "up", color: "from-green-500 to-green-600" },
    { icon: Users, label: "Currently Issued", value: stats.issuedBooks.toString(), trend: "up", color: "from-blue-500 to-blue-600" },
    // Keeping this static or 0 for now as explained
    { icon: AlertTriangle, label: "Overdue (Check List)", value: "-", trend: "down", color: "from-destructive to-red-600" },
  ];

  if (loading) {
      return (
        <DashboardLayout role="librarian">
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        </DashboardLayout>
      );
  }

  return (
    <DashboardLayout role="librarian">
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-secondary mb-2">Librarian Dashboard</h2>
        <p className="text-muted-foreground">Real-time overview of the library inventory.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl p-5 shadow-elegant hover:shadow-gold transition-shadow duration-300">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              {stat.value !== "-" && (
                  <div className="flex items-center gap-1 text-xs font-medium text-green-600">
                    <ArrowUpRight className="w-3 h-3" /> Live
                  </div>
              )}
            </div>
            <p className="text-2xl font-bold text-secondary">{stat.value}</p>
            <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-elegant p-6 mb-8">
        <h3 className="font-heading text-lg font-bold text-secondary mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/dashboard/librarian/books">
            <Button className="w-full btn-gold h-12">
              <Book className="w-4 h-4 mr-2" />
              Manage Books
            </Button>
          </Link>
          <Link to="/dashboard/librarian/issue">
            <Button className="w-full h-12" variant="outline">
              <CheckCircle className="w-4 h-4 mr-2" />
              Issue Book
            </Button>
          </Link>
          <Link to="/dashboard/librarian/returns">
            <Button className="w-full h-12" variant="outline">
              <Clock className="w-4 h-4 mr-2" />
              Return Book
            </Button>
          </Link>
          <Link to="/dashboard/librarian/requests">
            <Button className="w-full h-12" variant="outline">
              <TrendingUp className="w-4 h-4 mr-2" />
              View Requests
            </Button>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default LibrarianDashboard;