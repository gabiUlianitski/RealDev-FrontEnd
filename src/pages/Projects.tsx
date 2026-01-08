import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SEO } from '@/components/SEO';
import { useProjects } from '@/hooks/useProjects';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Building2, Plus, MapPin, Calendar, FolderOpen, TrendingUp, Euro, MessageSquare, CheckCircle2, Hammer, FileText, Home } from 'lucide-react';
import { marketplace } from '@/lib/api';
import { API_URL } from '@/config/api';
import { StatusBadge } from '@/components/ui/status-badge';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

export default function Projects() {
  const { role } = useAuth();
  const { data: myProjects, isLoading } = useProjects();
  const [myProjectsStatusFilter, setMyProjectsStatusFilter] = useState<string>('all');
  
  // Fetch invested projects for investors (using investor_positions, NOT bids)
  const { data: investedProjects, isLoading: investedLoading } = useQuery({
    queryKey: ['my-investments'],
    queryFn: async () => {
      const { data, error } = await marketplace.getMyInvestments();
      if (error) throw error;
      return data || [];
    },
    enabled: role === 'investor',
  });

  const formatCurrency = (amount: number | null) => {
    if (!amount) return '€0';
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'planning': return 'default';
      case 'permitted': return 'info';
      case 'fundraising': return 'secondary';
      case 'under_construction': return 'warning';
      case 'completed': return 'success';
      case 'sold': return 'success';
      default: return 'default';
    }
  };

  const filterProjectsByStatus = (projects: any[], statusFilter: string) => {
    if (statusFilter === 'all') return projects;
    return projects.filter((project: any) => project.status === statusFilter);
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'planning': return 'Planning';
      case 'permitted': return 'Permitted';
      case 'fundraising': return 'Fundraising';
      case 'under_construction': return 'Under Construction';
      case 'completed': return 'Completed';
      case 'sold': return 'Sold';
      default: return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'planning': return FileText;
      case 'permitted': return CheckCircle2;
      case 'fundraising': return TrendingUp;
      case 'under_construction': return Hammer;
      case 'completed': return CheckCircle2;
      case 'sold': return Home;
      default: return FolderOpen;
    }
  };

  const statusOptions = ['all', 'planning', 'permitted', 'fundraising', 'under_construction', 'completed', 'sold'];

  // Helper component for project card
  const ProjectCard = ({ project }: { project: any }) => (
    <Link
      key={project.id}
      to={`/projects/${project.id}`}
      className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <StatusBadge variant={getStatusVariant(project.status)}>
            {project.status.replace('_', ' ')}
          </StatusBadge>
          {project.esg_rating && (
            <span className="text-xs font-medium text-emerald-500">
              ESG: {project.esg_rating}
            </span>
          )}
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold group-hover:text-primary transition-colors">
            {project.name}
          </h3>
          <div className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            {project.location_city}, {project.location_state}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Total Budget</span>
            <span className="font-medium">{formatCurrency(project.total_budget_eur)}</span>
          </div>
          <ProgressBar value={project.progress_percent || 30} max={100} size="sm" />
        </div>

        {project.planned_end_date && (
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" />
            <span>Target: {format(new Date(project.planned_end_date), 'MMM yyyy')}</span>
          </div>
        )}
      </div>

      <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-primary/0 via-primary to-primary/0 opacity-0 transition-opacity group-hover:opacity-100" />
    </Link>
  );
  
  // Helper component for invested project card (for investors)
  const InvestedProjectCard = ({ project }: { project: any }) => (
    <div
      key={project.id}
      className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"
    >
      <Link to={`/projects/${project.id}`} className="block space-y-4">
        <div className="flex items-start justify-between">
          <StatusBadge variant={getStatusVariant(project.status)}>
            {project.status.replace('_', ' ')}
          </StatusBadge>
          <Badge variant="outline" className="text-xs">
            {project.my_investment_type || 'equity'}
          </Badge>
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold group-hover:text-primary transition-colors">
            {project.name}
          </h3>
          <div className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            {project.location_city}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            Developer: {project.developer_name}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-1">
              <Euro className="h-3.5 w-3.5" />
              My Investment
            </span>
            <span className="font-medium text-primary">{formatCurrency(parseFloat(project.my_investment || 0))}</span>
          </div>
          {project.my_equity_percent && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Equity Share</span>
              <span className="font-medium">{parseFloat(project.my_equity_percent).toFixed(1)}%</span>
            </div>
          )}
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5" />
              Expected ROI
            </span>
            <span className="font-medium text-green-600">{parseFloat(project.expected_roi || 0).toFixed(1)}%</span>
          </div>
        </div>

        <ProgressBar value={project.progress_percent || 0} max={100} size="sm" />
        
        {project.investment_date && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span>Invested: {format(new Date(project.investment_date), 'MMM dd, yyyy')}</span>
          </div>
        )}
      </Link>

      {/* Chat Button */}
      <div className="mt-4 pt-4 border-t flex justify-end">
        <Button asChild variant="outline" size="sm">
          <Link to={`/projects/${project.id}/chat`}>
            <MessageSquare className="h-4 w-4 mr-1" />
            Project Chat
          </Link>
        </Button>
      </div>

      <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-green-500/0 via-green-500 to-green-500/0 opacity-0 transition-opacity group-hover:opacity-100" />
    </div>
  );

  // Helper component for My Projects content
  const MyProjectsContent = () => {
    // For investors, show invested projects
    if (role === 'investor') {
      const projects = investedProjects || [];
      const loading = investedLoading;
      const filteredProjects = filterProjectsByStatus(projects, myProjectsStatusFilter);
      
      return (
        <>
          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-80 rounded-xl" />
              ))}
            </div>
          ) : projects.length > 0 ? (
            <>
              {/* Summary stats */}
              <div className="grid gap-4 md:grid-cols-4 mb-6">
                <div className="bg-card border rounded-lg p-4">
                  <div className="text-sm text-muted-foreground">Active Investments</div>
                  <div className="text-2xl font-bold">{projects.length}</div>
                </div>
                <div className="bg-card border rounded-lg p-4">
                  <div className="text-sm text-muted-foreground">Total Invested</div>
                  <div className="text-2xl font-bold text-primary">
                    {formatCurrency(projects.reduce((sum: number, p: any) => sum + parseFloat(p.my_investment || 0), 0))}
                  </div>
                </div>
                <div className="bg-card border rounded-lg p-4">
                  <div className="text-sm text-muted-foreground">Avg. Expected ROI</div>
                  <div className="text-2xl font-bold text-green-600">
                    {(projects.reduce((sum: number, p: any) => sum + parseFloat(p.expected_roi || 0), 0) / projects.length).toFixed(1)}%
                  </div>
                </div>
                <div className="bg-card border rounded-lg p-4">
                  <div className="text-sm text-muted-foreground">Under Construction</div>
                  <div className="text-2xl font-bold">
                    {projects.filter((p: any) => p.status === 'under_construction').length}
                  </div>
                </div>
              </div>

              {/* Status Filter Tabs */}
              <Tabs value={myProjectsStatusFilter} onValueChange={setMyProjectsStatusFilter} className="mb-6">
                <TabsList className="grid w-full grid-cols-7">
                  <TabsTrigger value="all">All</TabsTrigger>
                  {statusOptions.slice(1).map((status) => {
                    const Icon = getStatusIcon(status);
                    return (
                      <TabsTrigger key={status} value={status} className="flex items-center gap-1">
                        <Icon className="h-3 w-3" />
                        {getStatusLabel(status)}
                      </TabsTrigger>
                    );
                  })}
                </TabsList>
              </Tabs>
              
              {filteredProjects.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredProjects.map((project: any) => (
                    <InvestedProjectCard key={project.id} project={project} />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
                  <FolderOpen className="mx-auto h-12 w-12 text-muted-foreground/50" />
                  <h3 className="mt-4 font-display text-lg font-semibold">No projects found</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    No projects with status "{getStatusLabel(myProjectsStatusFilter)}" found.
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
              <TrendingUp className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 font-display text-lg font-semibold">No investments yet</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Go to the Marketplace to browse investment opportunities.
              </p>
              <Button asChild className="mt-6">
                <Link to="/marketplace">
                  <Building2 className="mr-2 h-4 w-4" />
                  Browse Marketplace
                </Link>
              </Button>
            </div>
          )}
        </>
      );
    }
    
    // For developers and other roles, show their own projects
    const filteredProjects = filterProjectsByStatus(myProjects || [], myProjectsStatusFilter);
    
    return (
      <>
        {role === 'developer' && (
          <div className="flex justify-end mb-6">
            <Button asChild>
              <Link to="/projects/new">
                <Plus className="mr-2 h-4 w-4" />
                New Project
              </Link>
            </Button>
          </div>
        )}

        {/* Status Filter Tabs */}
        {myProjects && myProjects.length > 0 && (
          <Tabs value={myProjectsStatusFilter} onValueChange={setMyProjectsStatusFilter} className="mb-6">
            <TabsList className="grid w-full grid-cols-7">
              <TabsTrigger value="all">All</TabsTrigger>
              {statusOptions.slice(1).map((status) => {
                const Icon = getStatusIcon(status);
                const count = myProjects.filter((p: any) => p.status === status).length;
                return (
                  <TabsTrigger key={status} value={status} className="flex items-center gap-1">
                    <Icon className="h-3 w-3" />
                    {getStatusLabel(status)}
                    {count > 0 && <Badge variant="secondary" className="ml-1 text-xs">{count}</Badge>}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>
        )}

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        ) : filteredProjects.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : myProjects && myProjects.length > 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
            <FolderOpen className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 font-display text-lg font-semibold">No projects found</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              No projects with status "{getStatusLabel(myProjectsStatusFilter)}" found.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
            <FolderOpen className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 font-display text-lg font-semibold">
              {role === 'developer' ? 'No projects yet' : 
               role === 'broker' ? 'No mandates yet' : 
               role === 'construction' ? 'No assigned projects' : 'No projects'}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {role === 'developer' ? 'Create your first project to get started.' : 
               role === 'broker' ? 'Get assigned to projects to see them here.' : 
               role === 'construction' ? 'Get assigned to projects to see them here.' : 'No projects available.'}
            </p>
            {role === 'developer' && (
              <Button asChild className="mt-6">
                <Link to="/projects/new">
                  <Plus className="mr-2 h-4 w-4" />
                  Create Project
                </Link>
              </Button>
            )}
          </div>
        )}
      </>
    );
  };


  return (
    <DashboardLayout>
      <SEO title="Projects" />
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold">Projects</h1>
            <p className="text-muted-foreground">
              {role === 'developer' ? 'Manage your construction projects' : 
               role === 'investor' ? 'View your investments and browse opportunities' :
               role === 'broker' ? 'View your mandates and browse projects' :
               role === 'construction' ? 'View assigned projects and browse opportunities' :
               'Browse available projects'}
            </p>
          </div>
        </div>

        {/* My Projects Content - No tabs needed since we only show "My Projects" */}
        <div className="space-y-6">
          <MyProjectsContent />
        </div>
      </div>
    </DashboardLayout>
  );
}
