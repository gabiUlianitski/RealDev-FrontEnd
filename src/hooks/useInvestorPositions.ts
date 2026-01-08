import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { investorPositions } from '@/lib/api';

export interface InvestorPosition {
  id: string;
  investor_id: string;
  project_id: string;
  invested_amount_eur: number;
  instrument_type: 'equity' | 'loan' | 'tokenized_share';
  expected_irr: number | null;
  expected_exit_date: string | null;
  created_at: string;
  updated_at: string;
  project_name?: string;
  location_city?: string;
  project_status?: string;
  latest_schedule_status?: string;
  latest_budget_status?: string;
  last_update_date?: string;
}

export interface InvestorPositionWithProject extends InvestorPosition {
  project?: {
    id: string;
    name: string;
    location_city: string;
    location_state: string;
  };
  latest_update?: {
    schedule_status: string;
    budget_status: string;
  };
}

export function useInvestorPositions() {
  const { user, role } = useAuth();

  return useQuery({
    queryKey: ['investor-positions', user?.id],
    queryFn: async () => {
      const { data, error } = await investorPositions.listMine();
      if (error) throw error;
      
      // Transform flat data to nested structure for Portfolio component
      const positions = (data as InvestorPosition[]).map(pos => ({
        ...pos,
        invested_amount_eur: parseFloat(String(pos.invested_amount_eur)),
        expected_irr: pos.expected_irr ? parseFloat(String(pos.expected_irr)) : null,
        project: pos.project_name ? {
          id: pos.project_id,
          name: pos.project_name,
          location_city: pos.location_city || '',
          location_state: '',
        } : undefined,
        latest_update: pos.latest_schedule_status ? {
          schedule_status: pos.latest_schedule_status,
          budget_status: pos.latest_budget_status || 'on_budget',
        } : undefined,
      })) as InvestorPositionWithProject[];
      
      return positions;
    },
    enabled: !!user && (role === 'investor' || role === 'admin'),
  });
}

export function useProjectInvestorPositions(projectId: string) {
  return useQuery({
    queryKey: ['investor-positions', 'project', projectId],
    queryFn: async () => {
      const { data, error } = await investorPositions.listByProject(projectId);
      if (error) throw error;
      return data as InvestorPosition[];
    },
    enabled: !!projectId,
  });
}
