import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { units } from '@/lib/api';
import { toast } from 'sonner';

export interface Unit {
  id: string;
  project_id: string;
  unit_number: string;
  unit_type: 'apartment' | 'retail' | 'office' | 'parking';
  floor: number | null;
  size_sqm: number | null;
  list_price_eur: number | null;
  status: 'available' | 'reserved' | 'sold';
  created_at: string;
  updated_at: string;
  project_name?: string;
  location_city?: string;
}

export function useUnits(projectId: string) {
  return useQuery({
    queryKey: ['units', projectId],
    queryFn: async () => {
      const { data, error } = await units.listByProject(projectId);
      if (error) throw error;
      return data as Unit[];
    },
    enabled: !!projectId,
  });
}

export function useBrokerUnits() {
  return useQuery({
    queryKey: ['broker-units'],
    queryFn: async () => {
      const { data, error } = await units.listForBroker();
      if (error) throw error;
      return data as Unit[];
    },
  });
}

export function useCreateUnit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (unit: Omit<Unit, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await units.create(unit);
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['units', data.project_id] });
      toast.success('Unit added');
    },
    onError: (error: Error) => {
      toast.error('Failed to add unit: ' + error.message);
    },
  });
}

export function useUpdateUnit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, projectId, ...updates }: Partial<Unit> & { id: string; projectId: string }) => {
      const { data, error } = await units.update(id, updates);
      if (error) throw error;
      return { ...data, projectId };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['units', data.projectId] });
      queryClient.invalidateQueries({ queryKey: ['broker-units'] });
      toast.success('Unit updated');
    },
    onError: (error: Error) => {
      toast.error('Failed to update unit: ' + error.message);
    },
  });
}

export function useDeleteUnit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: string; projectId: string }) => {
      const { error } = await units.delete(id);
      if (error) throw error;
      return { projectId };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['units', data.projectId] });
      toast.success('Unit deleted');
    },
    onError: (error: Error) => {
      toast.error('Failed to delete unit: ' + error.message);
    },
  });
}
