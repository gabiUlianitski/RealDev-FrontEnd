import { useState } from 'react';
import { useProjectUpdates, useCreateProjectUpdate, useDeleteProjectUpdate } from '@/hooks/useProjectUpdates';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBadge } from '@/components/ui/status-badge';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Plus, Trash2, FileText, Calendar } from 'lucide-react';
import { format } from 'date-fns';

interface ProjectUpdatesTabProps {
  projectId: string;
  canEdit: boolean;
}

export function ProjectUpdatesTab({ projectId, canEdit }: ProjectUpdatesTabProps) {
  const { data: updates, isLoading } = useProjectUpdates(projectId);
  const createUpdate = useCreateProjectUpdate();
  const deleteUpdate = useDeleteProjectUpdate();
  const [dialogOpen, setDialogOpen] = useState(false);

  const getScheduleVariant = (status: string | null) => {
    switch (status) {
      case 'on_track': return 'success';
      case 'delayed': return 'warning';
      case 'critical': return 'destructive';
      default: return 'default';
    }
  };

  const getBudgetVariant = (status: string | null) => {
    switch (status) {
      case 'on_budget': return 'success';
      case 'over_budget': return 'destructive';
      case 'under_budget': return 'info';
      default: return 'default';
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createUpdate.mutate({
      project_id: projectId,
      title: formData.get('title') as string,
      text: formData.get('text') as string || null,
      percent_complete_overall: formData.get('percent_complete') ? Number(formData.get('percent_complete')) : null,
      schedule_status: (formData.get('schedule_status') as 'on_track' | 'delayed' | 'critical') || null,
      budget_status: (formData.get('budget_status') as 'on_budget' | 'over_budget' | 'under_budget') || null,
    }, {
      onSuccess: () => setDialogOpen(false),
    });
  };

  if (isLoading) {
    return <Skeleton className="h-64 w-full rounded-xl" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          Project Timeline
        </h3>
        {canEdit && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Post Update
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Post Project Update</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" name="title" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="text">Update Text</Label>
                  <Textarea id="text" name="text" rows={4} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="percent_complete">Overall Completion (%)</Label>
                  <Input id="percent_complete" name="percent_complete" type="number" min={0} max={100} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Schedule Status</Label>
                    <Select name="schedule_status">
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="on_track">On Track</SelectItem>
                        <SelectItem value="delayed">Delayed</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Budget Status</Label>
                    <Select name="budget_status">
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="on_budget">On Budget</SelectItem>
                        <SelectItem value="over_budget">Over Budget</SelectItem>
                        <SelectItem value="under_budget">Under Budget</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={createUpdate.isPending}>
                  {createUpdate.isPending ? 'Posting...' : 'Post Update'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Timeline */}
      {updates && updates.length > 0 ? (
        <div className="relative space-y-6 pl-8">
          <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-border" />
          {updates.map((update, index) => (
            <Card key={update.id} className="relative">
              <div className="absolute -left-[29px] top-6 h-4 w-4 rounded-full border-2 border-primary bg-background" />
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{update.title}</CardTitle>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {format(new Date(update.update_date), 'dd MMM yyyy')}
                    </div>
                  </div>
                  {canEdit && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteUpdate.mutate({ id: update.id, projectId })}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {update.text && (
                  <p className="text-muted-foreground whitespace-pre-wrap mb-4">{update.text}</p>
                )}
                <div className="flex flex-wrap items-center gap-4">
                  {update.percent_complete_overall !== null && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">Progress:</span>
                      <ProgressBar value={update.percent_complete_overall} max={100} size="sm" className="w-24" />
                      <span className="text-sm font-medium">{update.percent_complete_overall}%</span>
                    </div>
                  )}
                  {update.schedule_status && (
                    <StatusBadge variant={getScheduleVariant(update.schedule_status)}>
                      {update.schedule_status.replace('_', ' ')}
                    </StatusBadge>
                  )}
                  {update.budget_status && (
                    <StatusBadge variant={getBudgetVariant(update.budget_status)}>
                      {update.budget_status.replace('_', ' ')}
                    </StatusBadge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No updates yet.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
