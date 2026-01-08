import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Building2, TrendingUp, Users, Shield, ArrowRight } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';

export default function Index() {
  const { user } = useAuth();

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <>
      <SEO />
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b border-border">
          <div className="container flex h-16 items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Building2 className="h-6 w-6 text-primary-foreground" />
              </div>
              <span className="font-display text-xl font-bold">MoCap</span>
            </Link>
            <div className="flex items-center gap-4">
              <Button variant="ghost" asChild>
                <Link to="/auth">Sign In</Link>
              </Button>
              <Button asChild>
                <Link to="/auth">Get Started</Link>
              </Button>
            </div>
          </div>
        </header>

        {/* Hero */}
        <section className="relative overflow-hidden py-24 lg:py-32">
          <div className="absolute inset-0 bg-gradient-to-b from-secondary/50 to-background" />
          <div className="container relative">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                Monitoring & Capital for{' '}
                <span className="text-gradient-accent">Construction Projects</span>
              </h1>
              <p className="mt-6 text-lg text-muted-foreground lg:text-xl">
                Connect developers, investors and brokers around real-estate development projects in Germany. 
                Real-time monitoring of project progress, budget, sales and capital structure.
              </p>
              <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                <Button size="lg" asChild>
                  <Link to="/auth">
                    Start Free <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/auth">Learn More</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-border py-24">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="font-display text-3xl font-bold">Built for German Real Estate</h2>
              <p className="mt-4 text-muted-foreground">
                Purpose-built platform connecting all stakeholders in construction projects.
              </p>
            </div>
            <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: Building2, title: 'Project Tracking', desc: 'Monitor progress, budgets, and timelines in real-time.' },
                { icon: TrendingUp, title: 'Capital Structure', desc: 'Visualize equity, mezzanine, and senior debt layers.' },
                { icon: Users, title: 'Role-Based Access', desc: 'Tailored dashboards for developers, investors, and brokers.' },
                { icon: Shield, title: 'Secure & Compliant', desc: 'Enterprise-grade security for sensitive financial data.' },
              ].map((feature) => (
                <div key={feature.title} className="rounded-xl border border-border bg-card p-6 transition-all hover:shadow-lg">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border py-12">
          <div className="container flex flex-col items-center justify-between gap-4 md:flex-row">
            <p className="text-sm text-muted-foreground">© 2024 MoCap. All rights reserved.</p>
            <div className="flex gap-6">
              <Link to="/auth" className="text-sm text-muted-foreground hover:text-foreground">Privacy</Link>
              <Link to="/auth" className="text-sm text-muted-foreground hover:text-foreground">Terms</Link>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
