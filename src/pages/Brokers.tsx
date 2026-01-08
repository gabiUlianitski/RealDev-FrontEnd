import { useQuery } from '@tanstack/react-query';
import { Briefcase, Users, Building2, Star, Shield, CheckCircle, MapPin, Clock, Percent } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SEO } from '@/components/SEO';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { marketplace } from '@/lib/api';

interface MarketplaceBroker {
  id: string;
  profile_id: string;
  name: string;
  email: string;
  company_name: string | null;
  phone: string | null;
  specialization_residential: boolean;
  specialization_commercial: boolean;
  geographic_coverage: string[] | null;
  units_sold_count: number;
  total_sales_value_eur: string;
  avg_time_to_sell_days: number;
  success_rate: string;
  network_size: number;
  current_availability_percent: number;
  commission_rate_percent: string;
  years_experience: number;
  rating: string;
  description: string | null;
  services: string[] | null;
  has_mandate_in_my_projects: boolean;
  my_project_mandate: {
    mandates_count: number;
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

export default function Brokers() {
  const { role } = useAuth();

  const { data: brokers, isLoading, error } = useQuery({
    queryKey: ['all-brokers'],
    queryFn: async () => {
      const { data, error } = await marketplace.getAllBrokers();
      if (error) throw error;
      return data as MarketplaceBroker[];
    },
  });

  // Calculate summary stats
  const totalBrokers = brokers?.length || 0;
  const myProjectBrokers = brokers?.filter(b => b.has_mandate_in_my_projects).length || 0;
  const totalSales = brokers?.reduce((sum, b) => sum + parseFloat(b.total_sales_value_eur || '0'), 0) || 0;
  const avgSuccessRate = brokers?.length 
    ? brokers.reduce((sum, b) => sum + parseFloat(b.success_rate || '0'), 0) / brokers.length 
    : 0;

  // Sort: brokers with my mandates first, then by rating
  const sortedBrokers = [...(brokers || [])].sort((a, b) => {
    if (a.has_mandate_in_my_projects && !b.has_mandate_in_my_projects) return -1;
    if (!a.has_mandate_in_my_projects && b.has_mandate_in_my_projects) return 1;
    return parseFloat(b.rating || '0') - parseFloat(a.rating || '0');
  });

  const getSpecializations = (broker: MarketplaceBroker) => {
    const specs = [];
    if (broker.specialization_residential) specs.push('Residential');
    if (broker.specialization_commercial) specs.push('Commercial');
    return specs;
  };

  const getAvailabilityColor = (percent: number) => {
    if (percent >= 70) return 'text-green-600';
    if (percent >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <DashboardLayout>
      <SEO title="Brokers | MoCap" description="View all brokers" />
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="font-display text-3xl font-bold flex items-center gap-3">
            <Briefcase className="h-8 w-8 text-primary" />
            Brokers
          </h1>
          <p className="text-muted-foreground">
            {role === 'developer' 
              ? 'View all brokers and see who has mandates in your projects'
              : 'Browse available brokers'}
          </p>
        </div>

        {/* Summary Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Brokers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalBrokers}</div>
              <p className="text-xs text-muted-foreground">Registered in marketplace</p>
            </CardContent>
          </Card>

          {role === 'developer' && (
            <Card className="border-blue-200 bg-blue-50/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">My Brokers</CardTitle>
                <CheckCircle className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{myProjectBrokers}</div>
                <p className="text-xs text-muted-foreground">Have mandates in your projects</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrencyShort(totalSales)}</div>
              <p className="text-xs text-muted-foreground">Combined sales volume</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Avg Success Rate</CardTitle>
              <Percent className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgSuccessRate.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">Average across all brokers</p>
            </CardContent>
          </Card>
        </div>

        {/* Brokers Grid */}
        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-80 rounded-xl" />
            ))}
          </div>
        ) : error ? (
          <Card className="p-12 text-center">
            <Briefcase className="mx-auto h-12 w-12 text-red-500/50" />
            <h3 className="mt-4 font-semibold">Error loading brokers</h3>
            <p className="text-muted-foreground">{(error as Error).message}</p>
          </Card>
        ) : sortedBrokers.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sortedBrokers.map((broker) => (
              <Card 
                key={broker.id} 
                className={`relative overflow-hidden hover:shadow-lg transition-shadow ${
                  broker.has_mandate_in_my_projects 
                    ? 'border-blue-300 bg-blue-50/30' 
                    : ''
                }`}
              >
                {/* My Broker Badge */}
                {broker.has_mandate_in_my_projects && (
                  <div className="absolute top-3 right-3 bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" />
                    My Broker
                  </div>
                )}

                <CardHeader className="pb-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Briefcase className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">
                        {broker.company_name || broker.name}
                      </CardTitle>
                      <CardDescription className="truncate">{broker.name}</CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Rating */}
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                    <span className="font-medium">{parseFloat(broker.rating || '0').toFixed(1)}</span>
                    <span className="text-muted-foreground text-sm">/ 5.0</span>
                    <span className="text-muted-foreground text-sm ml-2">
                      • {broker.years_experience} years exp.
                    </span>
                  </div>

                  {/* Specializations */}
                  <div className="flex flex-wrap gap-1">
                    {getSpecializations(broker).map((spec) => (
                      <Badge key={spec} variant="secondary" className="text-xs">
                        {spec}
                      </Badge>
                    ))}
                  </div>

                  {/* Geographic Coverage */}
                  {broker.geographic_coverage && broker.geographic_coverage.length > 0 && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      <span className="truncate">
                        {broker.geographic_coverage.slice(0, 3).join(', ')}
                        {broker.geographic_coverage.length > 3 && ` +${broker.geographic_coverage.length - 3}`}
                      </span>
                    </div>
                  )}

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-muted/50 rounded p-2">
                      <div className="text-muted-foreground text-xs">Success Rate</div>
                      <div className="font-semibold">{parseFloat(broker.success_rate || '0').toFixed(1)}%</div>
                    </div>
                    <div className="bg-muted/50 rounded p-2">
                      <div className="text-muted-foreground text-xs">Avg. Time to Sell</div>
                      <div className="font-semibold">{broker.avg_time_to_sell_days || 0} days</div>
                    </div>
                    <div className="bg-muted/50 rounded p-2">
                      <div className="text-muted-foreground text-xs">Units Sold</div>
                      <div className="font-semibold">{broker.units_sold_count || 0}</div>
                    </div>
                    <div className="bg-muted/50 rounded p-2">
                      <div className="text-muted-foreground text-xs">Commission</div>
                      <div className="font-semibold">{parseFloat(broker.commission_rate_percent || '0').toFixed(1)}%</div>
                    </div>
                  </div>

                  {/* Availability */}
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Availability:</span>
                    <span className={`font-semibold ${getAvailabilityColor(broker.current_availability_percent)}`}>
                      {broker.current_availability_percent}%
                    </span>
                  </div>

                  {/* My Mandate Info */}
                  {broker.has_mandate_in_my_projects && broker.my_project_mandate && (
                    <div className="bg-blue-100 border border-blue-200 rounded-lg p-3">
                      <div className="text-xs font-medium text-blue-800 mb-1">
                        Mandates in your projects:
                      </div>
                      <div className="text-sm font-bold text-blue-700">
                        {broker.my_project_mandate.mandates_count} mandate(s)
                      </div>
                      <div className="text-xs text-blue-600 mt-1">
                        {broker.my_project_mandate.project_names?.slice(0, 2).join(', ')}
                        {(broker.my_project_mandate.project_names?.length || 0) > 2 && 
                          ` +${broker.my_project_mandate.project_names.length - 2} more`}
                      </div>
                    </div>
                  )}

                  {/* Services */}
                  {broker.services && broker.services.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {broker.services.slice(0, 3).map((service, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {service}
                        </Badge>
                      ))}
                      {broker.services.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{broker.services.length - 3}
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* Description */}
                  {broker.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{broker.description}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <Briefcase className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 font-semibold">No brokers found</h3>
            <p className="text-muted-foreground">No brokers are registered in the marketplace yet.</p>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
