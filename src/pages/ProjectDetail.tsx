import { useParams, Link } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SEO } from '@/components/SEO';
import { useProject } from '@/hooks/useProjects';
import { useAuth } from '@/contexts/AuthContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBadge } from '@/components/ui/status-badge';
import { ArrowLeft, Edit, MapPin, Calendar, Euro, Building2 } from 'lucide-react';
import { format } from 'date-fns';
import { ProjectOverviewTab } from '@/components/project/ProjectOverviewTab';
import { ProjectCapitalTab } from '@/components/project/ProjectCapitalTab';
import { ProjectUnitsTab } from '@/components/project/ProjectUnitsTab';
import { ProjectUpdatesTab } from '@/components/project/ProjectUpdatesTab';
import { AssumptionsForm } from '@/components/financial-model/AssumptionsForm';

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const { role } = useAuth();
  const { data: project, isLoading } = useProject(id!);

  const canEdit = role === 'developer' || role === 'admin';
  
  // Debug logging
  console.log('ProjectDetail - Role:', role, 'canEdit:', canEdit, 'projectId:', id);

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

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </DashboardLayout>
    );
  }

  if (!project) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <Building2 className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 font-display text-lg font-semibold">Project not found</h3>
          <Button asChild className="mt-6" variant="outline">
            <Link to="/projects">Back to Projects</Link>
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <SEO title={project.name} />
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-3">
            <Link
              to="/projects"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Projects
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-3xl font-bold">{project.name}</h1>
              <StatusBadge variant={getStatusVariant(project.status)}>
                {project.status.replace('_', ' ')}
              </StatusBadge>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {project.location_city}, {project.location_state}, {project.location_country}
              </span>
              {project.start_date && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Started {format(new Date(project.start_date), 'MMM yyyy')}
                </span>
              )}
            </div>
          </div>
          {canEdit && (
            <Button asChild variant="outline">
              <Link to={`/projects/${project.id}/edit`}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Project
              </Link>
            </Button>
          )}
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-muted/50">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="capital">Capital Stack</TabsTrigger>
            <TabsTrigger value="units">Units</TabsTrigger>
            <TabsTrigger value="updates">Timeline & Updates</TabsTrigger>
            {canEdit && <TabsTrigger value="financial-model">Financial Model</TabsTrigger>}
          </TabsList>

          <TabsContent value="overview">
            <ProjectOverviewTab project={project} />
          </TabsContent>

          <TabsContent value="capital">
            <ProjectCapitalTab projectId={project.id} canEdit={canEdit} />
          </TabsContent>

          <TabsContent value="units">
            <ProjectUnitsTab projectId={project.id} canEdit={canEdit || role === 'broker'} />
          </TabsContent>

          <TabsContent value="updates">
            <ProjectUpdatesTab projectId={project.id} canEdit={canEdit} />
          </TabsContent>

          {canEdit && (
            <TabsContent value="financial-model">
              <AssumptionsForm projectId={project.id} />
            </TabsContent>
          )}
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
