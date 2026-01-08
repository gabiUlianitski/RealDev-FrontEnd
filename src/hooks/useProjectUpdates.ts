import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectUpdates } from '@/lib/api';
import { toast } from 'sonner';

export interface ProjectUpdate {
  id: string;
  project_id: string;
  created_by: string | null;
  update_date: string;
  title: string;
  text: string | null;
  percent_complete_overall: number | null;
  schedule_status: 'on_track' | 'delayed' | 'critical' | null;
  budget_status: 'on_budget' | 'over_budget' | 'under_budget' | null;
  image_urls: string[] | null;
  created_at: string;
  creator_name?: string;
}

export function useProjectUpdates(projectId: string) {
  return useQuery({
    queryKey: ['project-updates', projectId],
    queryFn: async () => {
      const { data, error } = await projectUpdates.listByProject(projectId);
      if (error) throw error;
      return data as ProjectUpdate[];
    },
    enabled: !!projectId,
  });
}

export function useCreateProjectUpdate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (update: Omit<ProjectUpdate, 'id' | 'created_at' | 'created_by' | 'creator_name'>) => {
      const { data, error } = await projectUpdates.create(update);
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['project-updates', data.project_id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast.success('Project update posted');
    },
    onError: (error: Error) => {
      toast.error('Failed to post update: ' + error.message);
    },
  });
}

export function useDeleteProjectUpdate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: string; projectId: string }) => {
      const { error } = await projectUpdates.delete(id);
      if (error) throw error;
      return { projectId };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['project-updates', data.projectId] });
      toast.success('Update deleted');
    },
    onError: (error: Error) => {
      toast.error('Failed to delete update: ' + error.message);
    },
  });
}
