import type { Project } from '@/hooks/useProjects';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Euro, Calendar, FileText, Leaf } from 'lucide-react';
import { format } from 'date-fns';

interface ProjectOverviewTabProps {
  project: Project;
}

export function ProjectOverviewTab({ project }: ProjectOverviewTabProps) {
  const formatCurrency = (amount: number | null) => {
    if (!amount) return '—';
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Budget Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Euro className="h-5 w-5 text-primary" />
            Budget Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Total Budget</span>
              <span className="font-semibold text-lg">{formatCurrency(project.total_budget_eur)}</span>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Hard Costs</span>
                <span className="font-medium">{formatCurrency(project.hard_costs_eur)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Soft Costs</span>
                <span className="font-medium">{formatCurrency(project.soft_costs_eur)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Contingency</span>
                <span className="font-medium">{formatCurrency(project.contingency_eur)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="h-5 w-5 text-primary" />
            Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Start Date</span>
              <span className="font-medium">
                {project.start_date ? format(new Date(project.start_date), 'dd MMM yyyy') : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Planned End</span>
              <span className="font-medium">
                {project.planned_end_date ? format(new Date(project.planned_end_date), 'dd MMM yyyy') : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Actual End</span>
              <span className="font-medium">
                {project.actual_end_date ? format(new Date(project.actual_end_date), 'dd MMM yyyy') : '—'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Description */}
      {project.description && (
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5 text-primary" />
              Description
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground whitespace-pre-wrap">{project.description}</p>
          </CardContent>
        </Card>
      )}

      {/* German-specific fields */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Leaf className="h-5 w-5 text-emerald-500" />
            Compliance & ESG
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Permit ID</span>
              <span className="font-medium">{project.permit_id || '—'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">KfW Program</span>
              <span className="font-medium">{project.kfw_program || '—'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">ESG Rating</span>
              <span className="font-medium text-emerald-500">{project.esg_rating || '—'}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
