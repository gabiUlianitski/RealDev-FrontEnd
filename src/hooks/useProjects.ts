import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { projects } from '@/lib/api';
import { toast } from 'sonner';

export interface Project {
  id: string;
  name: string;
  location_city: string;
  location_state: string;
  location_country: string;
  status: 'planning' | 'permitted' | 'under_construction' | 'completed' | 'sold';
  developer_id: string | null;
  start_date: string | null;
  planned_end_date: string | null;
  actual_end_date: string | null;
  total_budget_eur: number | null;
  soft_costs_eur: number | null;
  hard_costs_eur: number | null;
  contingency_eur: number | null;
  description: string | null;
  permit_id: string | null;
  kfw_program: string | null;
  esg_rating: string | null;
  is_public_to_investors: boolean | null;
  created_at: string;
  updated_at: string;
}

export type ProjectInsert = Omit<Project, 'id' | 'created_at' | 'updated_at'>;
export type ProjectUpdate = Partial<ProjectInsert>;

export function useProjects() {
  const { user, role } = useAuth();

  return useQuery({
    queryKey: ['projects', user?.id, role],
    queryFn: async () => {
      const { data, error } = await projects.list();
      if (error) throw error;
      return data as Project[];
    },
    enabled: !!user,
  });
}

export function usePublicProjects() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['projects-public', user?.id],
    queryFn: async () => {
      const { data, error } = await projects.listPublic();
      if (error) throw error;
      return data as Project[];
    },
    enabled: !!user,
  });
}

export function useProject(id: string) {
  return useQuery({
    queryKey: ['project', id],
    queryFn: async () => {
      const { data, error } = await projects.get(id);
      if (error) throw error;
      return data as Project;
    },
    enabled: !!id,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (project: Omit<ProjectInsert, 'developer_id'>) => {
      const { data, error } = await projects.create(project);
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project created successfully');
    },
    onError: (error: Error) => {
      toast.error('Failed to create project: ' + error.message);
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: ProjectUpdate & { id: string }) => {
      const { data, error } = await projects.update(id, updates);
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['project', data.id] });
      toast.success('Project updated successfully');
    },
    onError: (error: Error) => {
      toast.error('Failed to update project: ' + error.message);
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await projects.delete(id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project deleted successfully');
    },
    onError: (error: Error) => {
      toast.error('Failed to delete project: ' + error.message);
    },
  });
}
