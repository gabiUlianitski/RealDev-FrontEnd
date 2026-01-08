import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { brokerMandates } from '@/lib/api';

export interface BrokerMandate {
  id: string;
  project_id: string;
  broker_id: string;
  scope: 'sell_units' | 'raise_equity' | 'raise_debt';
  commission_structure: string | null;
  start_date: string;
  end_date: string | null;
  is_exclusive: boolean | null;
  created_at: string;
  updated_at: string;
  project_name?: string;
  location_city?: string;
  project_status?: string;
  total_units?: string;
  sold_units?: string;
  sold_revenue?: string;
  total_revenue?: string;
}

export interface BrokerMandateWithDetails extends Omit<BrokerMandate, 'total_units' | 'sold_units' | 'sold_revenue' | 'total_revenue'> {
  project?: {
    id: string;
    name: string;
    location_city: string;
    location_state: string;
  };
  unitStats: {
    total: number;
    sold: number;
    reserved: number;
    available: number;
    soldRevenue: number;
    totalRevenue: number;
  };
}

export function useBrokerMandates() {
  const { user, role } = useAuth();

  return useQuery({
    queryKey: ['broker-mandates', user?.id],
    queryFn: async () => {
      const { data, error } = await brokerMandates.listMine();
      if (error) throw error;
      
      // Transform flat data to nested structure for Mandates component
      const mandates = (data as BrokerMandate[]).map(m => {
        const totalUnits = parseInt(String(m.total_units || '0'));
        const soldUnits = parseInt(String(m.sold_units || '0'));
        const soldRevenue = parseFloat(String(m.sold_revenue || '0'));
        const totalRevenue = parseFloat(String(m.total_revenue || '0'));
        
        return {
          ...m,
          project: m.project_name ? {
            id: m.project_id,
            name: m.project_name,
            location_city: m.location_city || '',
            location_state: '',
          } : undefined,
          unitStats: {
            total: totalUnits,
            sold: soldUnits,
            reserved: 0, // API doesn't return reserved count
            available: totalUnits - soldUnits,
            soldRevenue: soldRevenue,
            totalRevenue: totalRevenue,
          },
        };
      }) as BrokerMandateWithDetails[];
      
      return mandates;
    },
    enabled: !!user && (role === 'broker' || role === 'admin'),
  });
}

export function useProjectBrokerMandates(projectId: string) {
  return useQuery({
    queryKey: ['broker-mandates', 'project', projectId],
    queryFn: async () => {
      const { data, error } = await brokerMandates.listByProject(projectId);
      if (error) throw error;
      return data as BrokerMandate[];
    },
    enabled: !!projectId,
  });
}
