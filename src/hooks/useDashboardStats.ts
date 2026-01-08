import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { stats } from '@/lib/api';

interface DeveloperStats {
  activeProjects: number;
  totalBudget: number;
  committedCapital: number;
  avgCompletion: number;
}

interface InvestorStats {
  totalInvested: number;
  activePositions: number;
  avgExpectedIRR: number;
  upcomingExits: number;
}

interface BrokerStats {
  activeMandates: number;
  unitsManaged: number;
  unitsSold: number;
  revenue: number;
}

interface AdminStats {
  totalUsers: number;
  totalProjects: number;
  totalCapital: number;
  activeDeals: number;
}

export type DashboardStats = DeveloperStats | InvestorStats | BrokerStats | AdminStats;

export function useDashboardStats() {
  const { user, role } = useAuth();

  return useQuery({
    queryKey: ['dashboard-stats', user?.id, role],
    queryFn: async (): Promise<DashboardStats | null> => {
      if (!user?.id || !role) return null;

      const { data, error } = await stats.getDashboard();
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id && !!role,
  });
}
