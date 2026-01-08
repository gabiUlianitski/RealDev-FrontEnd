import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectFinancialModel } from '@/lib/api';
import { toast } from 'sonner';

export interface FinancialModelData {
  project_start_date?: string | null;
  project_end_date?: string | null;
  acquisition_cost_eur?: number | null;
  purchase_price_eur?: number | null;
  net_usable_area_sqm?: number | null;
  gross_area_sqm?: number | null;
  construction_area_sqm?: number | null;
  gdc_eur?: number | null;
  gdv_eur?: number | null;
  profit_before_tax_eur?: number | null;
  roi_percent?: number | null;
  financial_model_data?: {
    assumptions?: {
      acquisition?: any;
      construction?: any;
      financing?: any;
      [key: string]: any;
    };
    timeline?: {
      quarters?: string[];
      cost_distribution?: any;
    };
    calculations?: any;
    sensitivity?: any;
  } | null;
}

export function useFinancialModel(projectId: string) {
  return useQuery({
    queryKey: ['financial-model', projectId],
    queryFn: async () => {
      const { data, error } = await projectFinancialModel.get(projectId);
      if (error) throw error;
      return data as FinancialModelData;
    },
    enabled: !!projectId,
  });
}

export function useUpdateFinancialModel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, data }: { projectId: string; data: Partial<FinancialModelData> }) => {
      const { data: result, error } = await projectFinancialModel.update(projectId, data);
      if (error) throw error;
      return result;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['financial-model', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId] });
      toast.success('Financial model updated successfully');
    },
    onError: (error: Error) => {
      toast.error('Failed to update financial model: ' + error.message);
    },
  });
}

export function useCalculateFinancialModel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, scenario }: { projectId: string; scenario?: any }) => {
      const { data, error } = await projectFinancialModel.calculate(projectId, scenario);
      if (error) throw error;
      return data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['financial-model', variables.projectId] });
      toast.success('Calculations completed');
    },
    onError: (error: Error) => {
      toast.error('Failed to calculate: ' + error.message);
    },
  });
}
