import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Layout from "@/components/layout/Layout";
import heroImage from "@/assets/hero-library.jpg";
import { Book, Users, Shield, BarChart3, Smartphone, Lock } from "lucide-react";

const Home = () => {
  const features = [
    {
      icon: Book,
      title: "Book Inventory",
      description: "Comprehensive book management with detailed cataloging",
    },
    {
      icon: Users,
      title: "Membership Control",
      description: "Manage students and librarians with role-based access",
    },
    {
      icon: Shield,
      title: "Secure Access",
      description: "Admin-controlled registration and password management",
    },
    {
      icon: BarChart3,
      title: "Analytics",
      description: "Track loans, returns, and library usage statistics",
    },
    {
      icon: Smartphone,
      title: "Responsive UI",
      description: "Access from any device with our mobile-friendly design",
    },
    {
      icon: Lock,
      title: "Role Management",
      description: "Three-tier access: Admin, Librarian, Student",
    },
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex items-center">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-secondary/90 via-secondary/70 to-transparent"></div>
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl">
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6 animate-fade-in">
              Welcome to the Library Management System
            </h1>
            <p className="text-xl md:text-2xl text-primary-foreground/80 mb-8 font-light animate-fade-in" style={{ animationDelay: "0.2s" }}>
              <span className="text-primary font-semibold">Elegant</span> •{" "}
              <span className="text-primary font-semibold">Powerful</span> •{" "}
              <span className="text-primary font-semibold">Modern</span>
            </p>
            <div className="flex flex-wrap gap-4 animate-fade-in" style={{ animationDelay: "0.4s" }}>
              <Link to="/login">
                <Button className="btn-gold text-lg px-8 py-6">Login</Button>
              </Link>
              <Link to="/register">
                <Button variant="outline" className="rounded-full border-2 border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-secondary text-lg px-8 py-6">
                  Register
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Preview */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-secondary mb-4">
              Why Choose Our System?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A comprehensive solution designed for educational institutions to manage their library operations efficiently.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="bg-white rounded-xl p-6 shadow-elegant hover:shadow-gold transition-all duration-300 hover:-translate-y-1"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-heading text-xl font-bold text-secondary mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-secondary to-brown-dark">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-primary-foreground mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            Join thousands of institutions already using our library management system.
          </p>
          <Link to="/register">
            <Button className="btn-gold text-lg px-10 py-6">
              Register Now
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
};

export default Home;
