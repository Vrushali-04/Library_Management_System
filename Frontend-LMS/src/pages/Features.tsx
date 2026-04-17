import Layout from "@/components/layout/Layout";
import { Book, Users, RefreshCw, BarChart3, Shield, Smartphone } from "lucide-react";

const Features = () => {
  const features = [
    {
      icon: Book,
      title: "Book Inventory",
      description: "Complete book management system with detailed cataloging, categorization, and real-time availability tracking. Add, edit, and remove books with ease.",
      color: "from-primary to-gold-dark",
    },
    {
      icon: Users,
      title: "Membership Control",
      description: "Comprehensive member management for students and librarians. Track membership status, loan history, and account details all in one place.",
      color: "from-secondary to-brown-dark",
    },
    {
      icon: RefreshCw,
      title: "Issue/Return Automation",
      description: "Streamlined book issue and return process with automatic due date calculation, overdue notifications, and fine management.",
      color: "from-primary to-gold-dark",
    },
    {
      icon: BarChart3,
      title: "Analytics & Reports",
      description: "Detailed analytics and reporting tools. Track library usage, popular books, member activity, and generate daily/monthly reports.",
      color: "from-secondary to-brown-dark",
    },
    {
      icon: Shield,
      title: "Security & Role Access",
      description: "Three-tier role-based access control. Admin manages all operations, Librarians handle books, and Students access their accounts securely.",
      color: "from-primary to-gold-dark",
    },
    {
      icon: Smartphone,
      title: "Responsive UI",
      description: "Beautiful, mobile-friendly interface that works seamlessly across all devices. Access the library system from anywhere, anytime.",
      color: "from-secondary to-brown-dark",
    },
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-secondary to-brown-dark">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-heading text-4xl md:text-5xl font-bold text-primary-foreground mb-6 animate-fade-in">
            Features
          </h1>
          <p className="text-xl text-primary-foreground/80 max-w-3xl mx-auto animate-fade-in" style={{ animationDelay: "0.2s" }}>
            Discover the powerful features that make our library management system the perfect choice for your institution.
          </p>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="bg-white rounded-xl shadow-elegant overflow-hidden hover:shadow-gold transition-all duration-300 hover:-translate-y-2 animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`bg-gradient-to-r ${feature.color} p-6`}>
                  <div className="w-14 h-14 rounded-lg bg-white/20 flex items-center justify-center">
                    <feature.icon className="w-7 h-7 text-primary-foreground" />
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-heading text-xl font-bold text-secondary mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role Features */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-secondary mb-4">
              Role-Based Features
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Each user role has access to specific features tailored to their responsibilities.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Admin */}
            <div className="bg-white rounded-xl p-6 shadow-elegant">
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-primary to-gold-dark flex items-center justify-center mb-4">
                <span className="text-primary-foreground font-bold text-lg">A</span>
              </div>
              <h3 className="font-heading text-xl font-bold text-secondary mb-4">Admin</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                  Review pending registrations
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                  Approve/reject students
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                  Create librarian accounts
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                  Manage all users
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                  System overview & stats
                </li>
              </ul>
            </div>

            {/* Librarian */}
            <div className="bg-white rounded-xl p-6 shadow-elegant">
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-secondary to-brown-dark flex items-center justify-center mb-4">
                <span className="text-primary-foreground font-bold text-lg">L</span>
              </div>
              <h3 className="font-heading text-xl font-bold text-secondary mb-4">Librarian</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  Add/Edit/Delete books
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  Manage inventory
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  Issue/Return books
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  Track overdue items
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  Generate reports
                </li>
              </ul>
            </div>

            {/* Student */}
            <div className="bg-white rounded-xl p-6 shadow-elegant">
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-primary to-gold-dark flex items-center justify-center mb-4">
                <span className="text-primary-foreground font-bold text-lg">S</span>
              </div>
              <h3 className="font-heading text-xl font-bold text-secondary mb-4">Student</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                  Search books
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                  View book catalogue
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                  Track my loans
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                  Request books
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                  Manage profile
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Features;
