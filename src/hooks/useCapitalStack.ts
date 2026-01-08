import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectCapitalStack } from '@/lib/api';
import { toast } from 'sonner';

export interface CapitalStackEntry {
  id: string;
  project_id: string;
  type: 'equity' | 'mezzanine_debt' | 'senior_debt';
  provider_name: string;
  committed_amount_eur: number;
  drawn_amount_eur: number;
  interest_rate: number | null;
  maturity_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export function useCapitalStack(projectId: string) {
  return useQuery({
    queryKey: ['project-capital-stack', projectId],
    queryFn: async () => {
      const { data, error } = await projectCapitalStack.listByProject(projectId);
      if (error) throw error;
      return data as CapitalStackEntry[];
    },
    enabled: !!projectId,
  });
}

export function useCreateCapitalStack() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (entry: Omit<CapitalStackEntry, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await projectCapitalStack.create(entry);
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['project-capital-stack', data.project_id] });
      toast.success('Capital stack entry added');
    },
    onError: (error: Error) => {
      toast.error('Failed to add entry: ' + error.message);
    },
  });
}

export function useDeleteCapitalStack() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: string; projectId: string }) => {
      const { error } = await projectCapitalStack.delete(id);
      if (error) throw error;
      return { projectId };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['project-capital-stack', data.projectId] });
      toast.success('Entry deleted');
    },
    onError: (error: Error) => {
      toast.error('Failed to delete entry: ' + error.message);
    },
  });
}
