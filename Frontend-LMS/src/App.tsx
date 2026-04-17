import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";


// Public Pages
import Index from "./pages/Index";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import About from "./pages/About";
import Features from "./pages/Features";
import PendingApproval from "./pages/PendingApproval";
import ChangePassword from "./pages/ChangePassword";
import NotFound from "./pages/NotFound";
import Notifications from "./pages/dashboard/Notifications";

// Admin Dashboard
import AdminDashboard from "./pages/dashboard/AdminDashboard";
import AdminCreateLibrarian from "./pages/dashboard/AdminCreateLibrarian";
import AdminUsers from "./pages/dashboard/AdminUsers";
import AdminPlans from "./pages/dashboard/AdminPlans";


// Student Dashboard
import StudentDashboard from "./pages/dashboard/StudentDashboard";
import StudentBooks from "./pages/dashboard/StudentBooks";
import StudentSearch from "./pages/dashboard/StudentSearch";
import Profile from "./pages/dashboard/Profile"; // Import Profile

// Librarian Dashboard
import LibrarianDashboard from "./pages/dashboard/LibrarianDashboard";
import LibrarianBooks from "./pages/dashboard/LibrarianBooks";
import LibrarianIssue from "./pages/dashboard/LibrarianIssue";
import LibrarianReturns from "./pages/dashboard/LibrarianReturns";
import LibrarianOverdue from "./pages/dashboard/LibrarianOverdue";
import LibrarianBorrowingHistory from "./pages/dashboard/LibrarianBorrowingHistory";
import LibrarianRequests from "./pages/dashboard/LibrarianRequests";

import AdminOverview from "./pages/dashboard/AdminOverview";
import AdminRegistrations from "./pages/dashboard/AdminRegistrations";
import AdminMembershipRequests from "./pages/dashboard/AdminMembershipRequests";
import StudentMembership from "./pages/dashboard/StudentMembership";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
       
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Index />} />
          <Route path="/home" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/about" element={<About />} />
          <Route path="/features" element={<Features />} />
          <Route path="/pending-approval" element={<PendingApproval />} />
          <Route path="/change-password" element={<ChangePassword />} />
 
          {/* Admin Dashboard Routes */}
          <Route path="/dashboard/admin" element={<AdminDashboard />} />
          <Route path="/dashboard/admin/registrations" element={<AdminRegistrations />} />          <Route path="/dashboard/admin/create-librarian" element={<AdminCreateLibrarian />} />
          <Route path="/dashboard/admin/users" element={<AdminUsers />} />
          <Route path="/dashboard/admin/plans" element={<AdminPlans />} />
          <Route path="/dashboard/admin/overview" element={<AdminDashboard />} />
          <Route path="/dashboard/admin/overview" element={<AdminOverview />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/dashboard/admin/memberships" element={<AdminMembershipRequests />} />

          {/* Student Dashboard Routes */}
          <Route path="/dashboard/student" element={<StudentDashboard />} />
          <Route path="/dashboard/student/search" element={<StudentSearch />} />
          <Route path="/dashboard/student/books" element={<StudentBooks />} />
          {/* UPDATED PROFILE ROUTE */}
          <Route path="/dashboard/student/profile" element={<Profile />} />
          <Route path="/dashboard/student/membership" element={<StudentMembership />} />

          {/* Librarian Dashboard Routes */}
          <Route path="/dashboard/librarian" element={<LibrarianDashboard />} />
          <Route path="/dashboard/librarian/books" element={<LibrarianBooks />} />
          <Route path="/dashboard/librarian/requests" element={<LibrarianRequests />} />
          <Route path="/dashboard/librarian/issue" element={<LibrarianIssue />} />
          <Route path="/dashboard/librarian/returns" element={<LibrarianReturns />} />
          <Route path="/dashboard/librarian/overdue" element={<LibrarianOverdue />} />
          <Route path="/dashboard/librarian/history" element={<LibrarianBorrowingHistory />} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
   
);

export default App;