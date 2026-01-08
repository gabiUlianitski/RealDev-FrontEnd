import { useQuery } from '@tanstack/react-query';
import { TrendingUp, Users, Euro, Building2, Star, Shield, CheckCircle, MapPin, Briefcase } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SEO } from '@/components/SEO';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { marketplace } from '@/lib/api';

interface MarketplaceInvestor {
  id: string;
  profile_id: string;
  name: string;
  email: string;
  company_name: string | null;
  phone: string | null;
  investment_capacity_eur: string;
  min_investment_eur: string;
  max_investment_eur: string;
  preferred_residential: boolean;
  preferred_commercial: boolean;
  preferred_mixed_use: boolean;
  geographic_preferences: string[] | null;
  risk_appetite: string;
  min_expected_roi_percent: string;
  investment_horizon_months: number;
  investments_count: number;
  successful_exits: number;
  total_invested_eur: string;
  available_for_new_investments: boolean;
  esg_preference: boolean;
  rating: string;
  description: string | null;
  investment_criteria: string | null;
  has_invested_in_my_projects: boolean;
  my_project_investment: {
    total_invested: string;
    investments_count: number;
    project_names: string[];
  } | null;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCurrencyShort(value: number): string {
  if (value >= 1000000) {
    return `€${(value / 1000000).toFixed(1)}M`;
  }
  return formatCurrency(value);
}

export default function Investors() {
  const { role } = useAuth();

  const { data: investors, isLoading, error } = useQuery({
    queryKey: ['all-investors'],
    queryFn: async () => {
      const { data, error } = await marketplace.getAllInvestors();
      if (error) throw error;
      return data as MarketplaceInvestor[];
    },
  });

  // Calculate summary stats
  const totalInvestors = investors?.length || 0;
  const myProjectInvestors = investors?.filter(i => i.has_invested_in_my_projects).length || 0;
  const totalCapacity = investors?.reduce((sum, i) => sum + parseFloat(i.investment_capacity_eur || '0'), 0) || 0;
  const availableInvestors = investors?.filter(i => i.available_for_new_investments).length || 0;

  // Sort: investors in my projects first, then by rating
  const sortedInvestors = [...(investors || [])].sort((a, b) => {
    if (a.has_invested_in_my_projects && !b.has_invested_in_my_projects) return -1;
    if (!a.has_invested_in_my_projects && b.has_invested_in_my_projects) return 1;
    return parseFloat(b.rating || '0') - parseFloat(a.rating || '0');
  });

  const getSpecializations = (investor: MarketplaceInvestor) => {
    const specs = [];
    if (investor.preferred_residential) specs.push('Residential');
    if (investor.preferred_commercial) specs.push('Commercial');
    if (investor.preferred_mixed_use) specs.push('Mixed Use');
    return specs;
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'conservative': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'moderate': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'aggressive': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <DashboardLayout>
      <SEO title="Investors | MoCap" description="View all investors" />
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="font-display text-3xl font-bold flex items-center gap-3">
            <TrendingUp className="h-8 w-8 text-primary" />
            Investors
          </h1>
          <p className="text-muted-foreground">
            {role === 'developer' 
              ? 'View all investors and see who has invested in your projects'
              : 'Browse available investors'}
          </p>
        </div>

        {/* Summary Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Investors</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalInvestors}</div>
              <p className="text-xs text-muted-foreground">Registered in marketplace</p>
            </CardContent>
          </Card>

          {role === 'developer' && (
            <Card className="border-green-200 bg-green-50/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">My Investors</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{myProjectInvestors}</div>
                <p className="text-xs text-muted-foreground">Invested in your projects</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Capacity</CardTitle>
              <Euro className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrencyShort(totalCapacity)}</div>
              <p className="text-xs text-muted-foreground">Available for investment</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Available</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{availableInvestors}</div>
              <p className="text-xs text-muted-foreground">Looking for opportunities</p>
            </CardContent>
          </Card>
        </div>

        {/* Investors Grid */}
        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-80 rounded-xl" />
            ))}
          </div>
        ) : error ? (
          <Card className="p-12 text-center">
            <TrendingUp className="mx-auto h-12 w-12 text-red-500/50" />
            <h3 className="mt-4 font-semibold">Error loading investors</h3>
            <p className="text-muted-foreground">{(error as Error).message}</p>
          </Card>
        ) : sortedInvestors.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sortedInvestors.map((investor) => (
              <Card 
                key={investor.id} 
                className={`relative overflow-hidden hover:shadow-lg transition-shadow ${
                  investor.has_invested_in_my_projects 
                    ? 'border-green-300 bg-green-50/30' 
                    : ''
                }`}
              >
                {/* My Investor Badge */}
                {investor.has_invested_in_my_projects && (
                  <div className="absolute top-3 right-3 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" />
                    My Investor
                  </div>
                )}

                <CardHeader className="pb-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">
                        {investor.company_name || investor.name}
                      </CardTitle>
                      <CardDescription className="truncate">{investor.name}</CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Rating */}
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                    <span className="font-medium">{parseFloat(investor.rating || '0').toFixed(1)}</span>
                    <span className="text-muted-foreground text-sm">/ 5.0</span>
                  </div>

                  {/* Specializations */}
                  <div className="flex flex-wrap gap-1">
                    {getSpecializations(investor).map((spec) => (
                      <Badge key={spec} variant="secondary" className="text-xs">
                        {spec}
                      </Badge>
                    ))}
                    <Badge variant="outline" className={`text-xs ${getRiskColor(investor.risk_appetite)}`}>
                      {investor.risk_appetite}
                    </Badge>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-muted/50 rounded p-2">
                      <div className="text-muted-foreground text-xs">Capacity</div>
                      <div className="font-semibold">{formatCurrencyShort(parseFloat(investor.investment_capacity_eur))}</div>
                    </div>
                    <div className="bg-muted/50 rounded p-2">
                      <div className="text-muted-foreground text-xs">Min ROI</div>
                      <div className="font-semibold">{parseFloat(investor.min_expected_roi_percent || '0').toFixed(1)}%</div>
                    </div>
                    <div className="bg-muted/50 rounded p-2">
                      <div className="text-muted-foreground text-xs">Investments</div>
                      <div className="font-semibold">{investor.investments_count || 0}</div>
                    </div>
                    <div className="bg-muted/50 rounded p-2">
                      <div className="text-muted-foreground text-xs">Exits</div>
                      <div className="font-semibold">{investor.successful_exits || 0}</div>
                    </div>
                  </div>

                  {/* My Investment Info */}
                  {investor.has_invested_in_my_projects && investor.my_project_investment && (
                    <div className="bg-green-100 border border-green-200 rounded-lg p-3">
                      <div className="text-xs font-medium text-green-800 mb-1">
                        Invested in your projects:
                      </div>
                      <div className="text-sm font-bold text-green-700">
                        {formatCurrency(parseFloat(investor.my_project_investment.total_invested))}
                      </div>
                      <div className="text-xs text-green-600 mt-1">
                        {investor.my_project_investment.project_names?.slice(0, 2).join(', ')}
                        {(investor.my_project_investment.project_names?.length || 0) > 2 && 
                          ` +${investor.my_project_investment.project_names.length - 2} more`}
                      </div>
                    </div>
                  )}

                  {/* ESG Badge */}
                  {investor.esg_preference && (
                    <Badge variant="outline" className="text-green-600 border-green-600">
                      <Shield className="h-3 w-3 mr-1" />
                      ESG Focused
                    </Badge>
                  )}

                  {/* Availability */}
                  {!investor.available_for_new_investments && (
                    <Badge variant="outline" className="text-orange-600 border-orange-600">
                      Currently Unavailable
                    </Badge>
                  )}

                  {/* Description */}
                  {investor.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{investor.description}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <TrendingUp className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 font-semibold">No investors found</h3>
            <p className="text-muted-foreground">No investors are registered in the marketplace yet.</p>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
