import { ReactNode, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  Book, 
  Home, 
  Users, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  UserCheck,
  UserPlus,
  BarChart3,
  Search,
  BookOpen,
  FileText,
  Clock,
  PlusCircle,
  Library,
  Bell,
  BookPlus,
  CreditCard 
} from "lucide-react";
import { auth } from "@/lib/api"; 
import { useNotifications } from "@/hooks/useNotifications"; // Hook for real count

interface DashboardLayoutProps {
  children: ReactNode;
  role: "admin" | "student" | "librarian";
}

const DashboardLayout = ({ children, role }: DashboardLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  
  // Use the notification hook to get real-time unread count
  const { unreadCount } = useNotifications();

  const adminLinks = [
    { path: "/dashboard/admin", label: "Dashboard", icon: Home },
    { path: "/dashboard/admin/registrations", label: "Pending Registrations", icon: UserCheck },
    { path: "/dashboard/admin/memberships", label: "Membership Requests", icon: CreditCard }, // Added Membership Link
    { path: "/dashboard/admin/create-librarian", label: "Create Librarian", icon: UserPlus },
    { path: "/dashboard/admin/users", label: "User Management", icon: Users },
    { path: "/dashboard/admin/plans", label: "Membership Plans", icon: CreditCard },
  ];

  const studentLinks = [
    { path: "/dashboard/student", label: "Dashboard", icon: Home },
    { path: "/dashboard/student/search", label: "Search Books", icon: Search },
    { path: "/dashboard/student/books", label: "Your Books", icon: FileText },
    { path: "/dashboard/student/profile", label: "Profile", icon: Settings },
    { path: "/dashboard/student/membership", label: "Membership", icon: CreditCard },
  ];

  const librarianLinks = [
    { path: "/dashboard/librarian", label: "Dashboard", icon: Home },
    { path: "/dashboard/librarian/books", label: "Manage Books", icon: Library },
    { path: "/dashboard/librarian/requests", label: "Book Requests", icon: BookPlus },
    { path: "/dashboard/librarian/issue", label: "Issue Book", icon: PlusCircle },
    { path: "/dashboard/librarian/returns", label: "Return Book", icon: BookOpen },
    { path: "/dashboard/librarian/overdue", label: "Overdue List", icon: Clock },
    { path: "/dashboard/librarian/history", label: "Borrowing History", icon: FileText },
  ];

  const links = role === "admin" ? adminLinks : role === "student" ? studentLinks : librarianLinks;
  const roleTitle = role === "admin" ? "Admin" : role === "student" ? "Student" : "Librarian";

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    auth.logout();
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-64" : "w-20"
        } bg-white shadow-elegant transition-all duration-300 fixed h-full z-40`}
      >
        <div className="p-4 flex items-center justify-between border-b border-border">
          {sidebarOpen && (
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-gold-dark flex items-center justify-center">
                <Book className="w-4 h-4 text-white" />
              </div>
              <span className="font-heading text-lg font-bold text-secondary">LibraryMS</span>
            </Link>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <div className="p-4">
          {sidebarOpen && (
            <div className="mb-6 p-3 bg-card rounded-lg">
              <p className="text-sm text-muted-foreground">Logged in as</p>
              <p className="font-semibold text-secondary">{roleTitle}</p>
            </div>
          )}

          <nav className="space-y-2">
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                  isActive(link.path)
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted text-foreground"
                }`}
              >
                <link.icon className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && <span className="text-sm font-medium">{link.label}</span>}
              </Link>
            ))}
          </nav>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-destructive/10 text-destructive w-full transition-colors"
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`flex-1 ${sidebarOpen ? "ml-64" : "ml-20"} transition-all duration-300`}>
        {/* Top Header */}
        <header className="bg-white shadow-sm sticky top-0 z-30 p-4 flex items-center justify-between">
          <h1 className="font-heading text-xl font-bold text-secondary">
            {roleTitle} Dashboard
          </h1>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/notifications")}
              className="p-2 rounded-full hover:bg-muted transition-colors relative"
              title="Notifications"
            >
              <Bell className="w-5 h-5 text-muted-foreground" />
              
              {/* --- REAL UNREAD COUNT BADGE --- */}
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-destructive"></span>
                </span>
              )}
            </button>
            
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="font-semibold text-primary">{roleTitle[0]}</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

export default DashboardLayout;