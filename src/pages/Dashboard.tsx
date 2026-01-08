import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/dashboard/StatCard';
import { SEO } from '@/components/SEO';
import { Building2, TrendingUp, Users, Euro, Briefcase, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link, Navigate } from 'react-router-dom';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { useProjects } from '@/hooks/useProjects';
import { Skeleton } from '@/components/ui/skeleton';

function formatCurrency(value: number): string {
  if (value >= 1000000) {
    return `€${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `€${(value / 1000).toFixed(0)}K`;
  }
  return `€${value.toFixed(0)}`;
}

export default function Dashboard() {
  const { role, profile } = useAuth();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: projects, isLoading: projectsLoading } = useProjects();

  const hasData = role === 'developer' 
    ? (projects && projects.length > 0)
    : stats != null && (
        (role === 'investor' && stats && 'totalInvested' in stats && stats.totalInvested > 0) ||
        (role === 'broker' && stats && 'activeMandates' in stats && stats.activeMandates > 0) ||
        (role === 'admin' && stats && 'totalProjects' in stats && stats.totalProjects > 0)
      );

  const isLoading = statsLoading || (role === 'developer' && projectsLoading);

  return (
    <DashboardLayout>
      <SEO title="Dashboard" />
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold">
              Welcome back, {profile?.name?.split(' ')[0] || 'User'}
            </h1>
            <p className="text-muted-foreground">
              {role === 'developer' && 'Manage your construction projects and capital'}
              {role === 'investor' && 'Monitor your investment portfolio'}
              {role === 'broker' && 'Track your mandates and unit sales'}
              {role === 'admin' && 'Platform administration overview'}
            </p>
          </div>
          {role === 'developer' && (
            <Button asChild>
              <Link to="/projects/new">
                <Building2 className="mr-2 h-4 w-4" />
                New Project
              </Link>
            </Button>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {isLoading ? (
            <>
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="rounded-xl border bg-card p-6">
                  <Skeleton className="h-4 w-24 mb-4" />
                  <Skeleton className="h-8 w-16 mb-2" />
                  <Skeleton className="h-3 w-20" />
                </div>
              ))}
            </>
          ) : (
            <>
              {role === 'developer' && stats && typeof stats === 'object' && 'activeProjects' in stats && (
                <>
                  <StatCard 
                    title="Active Projects" 
                    value={stats.activeProjects.toString()} 
                    icon={<Building2 className="h-6 w-6" />}
                    subtitle="In progress"
                  />
                  <StatCard 
                    title="Total Budget" 
                    value={formatCurrency(stats.totalBudget)} 
                    icon={<Euro className="h-6 w-6" />}
                    subtitle="Across all projects"
                  />
                  <StatCard 
                    title="Committed Capital" 
                    value={formatCurrency(stats.committedCapital)} 
                    icon={<TrendingUp className="h-6 w-6" />}
                    subtitle="Total funding secured"
                  />
                  <StatCard 
                    title="Avg. Completion" 
                    value={`${stats.avgCompletion.toFixed(0)}%`} 
                    icon={<Users className="h-6 w-6" />}
                    subtitle="Average progress"
                  />
                </>
              )}
              {role === 'investor' && stats && typeof stats === 'object' && 'totalInvested' in stats && (
                <>
                  <StatCard 
                    title="Total Invested" 
                    value={formatCurrency(stats.totalInvested)} 
                    icon={<Euro className="h-6 w-6" />}
                    subtitle="Portfolio value"
                  />
                  <StatCard 
                    title="Active Positions" 
                    value={stats.activePositions.toString()} 
                    icon={<Building2 className="h-6 w-6" />}
                    subtitle="Current investments"
                  />
                  <StatCard 
                    title="Avg. Expected IRR" 
                    value={`${stats.avgExpectedIRR.toFixed(1)}%`} 
                    icon={<TrendingUp className="h-6 w-6" />}
                    subtitle="Weighted average"
                  />
                  <StatCard 
                    title="Upcoming Exits" 
                    value={stats.upcomingExits.toString()} 
                    icon={<Calendar className="h-6 w-6" />}
                    subtitle="Next 6 months"
                  />
                </>
              )}
              {role === 'broker' && stats && typeof stats === 'object' && 'activeMandates' in stats && (
                <>
                  <StatCard 
                    title="Active Mandates" 
                    value={stats.activeMandates.toString()} 
                    icon={<Briefcase className="h-6 w-6" />}
                    subtitle="Current mandates"
                  />
                  <StatCard 
                    title="Units Managed" 
                    value={stats.unitsManaged.toString()} 
                    icon={<Building2 className="h-6 w-6" />}
                    subtitle="Total units"
                  />
                  <StatCard 
                    title="Units Sold" 
                    value={stats.unitsSold.toString()} 
                    icon={<TrendingUp className="h-6 w-6" />}
                    subtitle="Completed sales"
                  />
                  <StatCard 
                    title="Revenue" 
                    value={formatCurrency(stats.revenue)} 
                    icon={<Euro className="h-6 w-6" />}
                    subtitle="From sold units"
                  />
                </>
              )}
              {role === 'admin' && stats && typeof stats === 'object' && 'totalUsers' in stats && (
                <>
                  <StatCard 
                    title="Total Users" 
                    value={stats.totalUsers.toString()} 
                    icon={<Users className="h-6 w-6" />}
                    subtitle="Registered accounts"
                  />
                  <StatCard 
                    title="Total Projects" 
                    value={stats.totalProjects.toString()} 
                    icon={<Building2 className="h-6 w-6" />}
                    subtitle="All projects"
                  />
                  <StatCard 
                    title="Total Capital" 
                    value={formatCurrency(stats.totalCapital)} 
                    icon={<Euro className="h-6 w-6" />}
                    subtitle="Committed funding"
                  />
                  <StatCard 
                    title="Active Deals" 
                    value={stats.activeDeals.toString()} 
                    icon={<TrendingUp className="h-6 w-6" />}
                    subtitle="In progress"
                  />
                </>
              )}
            </>
          )}
        </div>

        {/* Empty state - only show when no data */}
        {!isLoading && !hasData && (
          <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
            <Building2 className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 font-display text-lg font-semibold">No data yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {role === 'developer' && 'Create your first project to get started.'}
              {role === 'investor' && 'Your investment positions will appear here.'}
              {role === 'broker' && 'Your mandates will appear here.'}
              {role === 'admin' && 'Platform data will be displayed here.'}
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              {role === 'developer' && (
                <Button asChild>
                  <Link to="/projects/new">Create Project</Link>
                </Button>
              )}
              {role === 'investor' && (
                <Button asChild variant="outline">
                  <Link to="/portfolio">View Portfolio</Link>
                </Button>
              )}
              {role === 'broker' && (
                <Button asChild variant="outline">
                  <Link to="/mandates">View Mandates</Link>
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Quick links for non-empty states */}
        {!isLoading && hasData && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {role === 'developer' && (
              <>
                <Link 
                  to="/projects"
                  className="rounded-xl border bg-card p-6 hover:bg-accent/50 transition-colors"
                >
                  <Building2 className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold">View Projects</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Manage your construction projects
                  </p>
                </Link>
              </>
            )}
            {role === 'investor' && (
              <>
                <Link 
                  to="/portfolio"
                  className="rounded-xl border bg-card p-6 hover:bg-accent/50 transition-colors"
                >
                  <TrendingUp className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold">View Portfolio</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Track your investment positions
                  </p>
                </Link>
                <Link 
                  to="/projects"
                  className="rounded-xl border bg-card p-6 hover:bg-accent/50 transition-colors"
                >
                  <Building2 className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold">Browse Projects</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    View available investment opportunities
                  </p>
                </Link>
              </>
            )}
            {role === 'broker' && (
              <>
                <Link 
                  to="/mandates"
                  className="rounded-xl border bg-card p-6 hover:bg-accent/50 transition-colors"
                >
                  <Briefcase className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold">View Mandates</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Manage your active mandates
                  </p>
                </Link>
              </>
            )}
            {role === 'admin' && (
              <>
                <Link 
                  to="/projects"
                  className="rounded-xl border bg-card p-6 hover:bg-accent/50 transition-colors"
                >
                  <Building2 className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold">All Projects</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    View and manage all projects
                  </p>
                </Link>
                <Link 
                  to="/users"
                  className="rounded-xl border bg-card p-6 hover:bg-accent/50 transition-colors"
                >
                  <Users className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold">User Management</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Manage platform users and roles
                  </p>
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
