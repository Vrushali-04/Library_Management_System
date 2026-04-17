import Layout from "@/components/layout/Layout";
import { Book, Users, Shield, Award, Target, Heart } from "lucide-react";

const About = () => {
  const values = [
    {
      icon: Target,
      title: "Our Mission",
      description: "To revolutionize library management with an elegant, user-friendly system that enhances the educational experience.",
    },
    {
      icon: Heart,
      title: "Our Vision",
      description: "Creating seamless connections between students, librarians, and knowledge resources worldwide.",
    },
    {
      icon: Award,
      title: "Our Values",
      description: "Excellence, innovation, accessibility, and a commitment to empowering educational institutions.",
    },
  ];

  const stats = [
    { value: "500+", label: "Institutions" },
    { value: "100K+", label: "Active Users" },
    { value: "1M+", label: "Books Managed" },
    { value: "99.9%", label: "Uptime" },
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-secondary to-brown-dark">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-heading text-4xl md:text-5xl font-bold text-primary-foreground mb-6 animate-fade-in">
            About Our System
          </h1>
          <p className="text-xl text-primary-foreground/80 max-w-3xl mx-auto animate-fade-in" style={{ animationDelay: "0.2s" }}>
            A comprehensive library management solution designed to streamline operations and enhance the educational experience.
          </p>
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((item, index) => (
              <div
                key={item.title}
                className="bg-white rounded-xl p-8 shadow-elegant text-center hover:shadow-gold transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                  <item.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-heading text-2xl font-bold text-secondary mb-4">
                  {item.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className="text-center animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <p className="font-heading text-4xl md:text-5xl font-bold text-primary mb-2">
                  {stat.value}
                </p>
                <p className="text-muted-foreground font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Highlight */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-secondary mb-4">
              What Makes Us Different
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our system is built with a focus on elegance, security, and ease of use.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="flex gap-4 p-6 bg-white rounded-xl shadow-elegant">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-heading text-xl font-bold text-secondary mb-2">
                  Role-Based Security
                </h3>
                <p className="text-muted-foreground">
                  Three-tier access system with Admin, Librarian, and Student roles ensuring data security and appropriate access levels.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-6 bg-white rounded-xl shadow-elegant">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-heading text-xl font-bold text-secondary mb-2">
                  Admin-Controlled Registration
                </h3>
                <p className="text-muted-foreground">
                  Student registrations require admin approval, ensuring only verified members gain access to library resources.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-6 bg-white rounded-xl shadow-elegant">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Book className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-heading text-xl font-bold text-secondary mb-2">
                  Comprehensive Cataloging
                </h3>
                <p className="text-muted-foreground">
                  Full book inventory management with detailed categorization, search, and availability tracking.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-6 bg-white rounded-xl shadow-elegant">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Award className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-heading text-xl font-bold text-secondary mb-2">
                  Elegant User Experience
                </h3>
                <p className="text-muted-foreground">
                  Beautiful, intuitive interface designed for ease of use across all devices and user roles.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default About;
