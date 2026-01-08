import { useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { useQuery } from '@tanstack/react-query';
import { API_URL } from '@/config/api';
import { TrendingUp, Calendar, ExternalLink, AlertTriangle, CheckCircle, AlertCircle, BarChart3 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SEO } from '@/components/SEO';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useInvestorPositions, InvestorPositionWithProject } from '@/hooks/useInvestorPositions';
import { useAuth } from '@/contexts/AuthContext';

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function getRiskIndicator(position: InvestorPositionWithProject) {
  const scheduleStatus = position.latest_update?.schedule_status;
  const budgetStatus = position.latest_update?.budget_status;

  if (scheduleStatus === 'critical' || budgetStatus === 'over_budget') {
    return { color: 'destructive' as const, icon: AlertCircle, label: 'High Risk' };
  }
  if (scheduleStatus === 'delayed') {
    return { color: 'warning' as const, icon: AlertTriangle, label: 'Medium Risk' };
  }
  return { color: 'success' as const, icon: CheckCircle, label: 'On Track' };
}

function getInstrumentBadgeVariant(type: string) {
  switch (type) {
    case 'equity':
      return 'default';
    case 'loan':
      return 'secondary';
    case 'tokenized_share':
      return 'outline';
    default:
      return 'default';
  }
}

export default function Portfolio() {
  const { profile } = useAuth();
  const { data: positions, isLoading, error } = useInvestorPositions();
  const [scoreDialogOpen, setScoreDialogOpen] = useState(false);

  // Fetch portfolio (completed investments from projects table)
  const { data: portfolioData } = useQuery({
    queryKey: ['portfolio-projects'],
    queryFn: async () => {
      const token = localStorage.getItem('access_token');
      const response = await fetch(
        `http://localhost:3031/api/marketplace/projects/portfolio`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!response.ok) throw new Error('Failed to fetch portfolio');
      return response.json();
    },
  });

  const historyStats = portfolioData?.stats || {};
  const portfolioInvestments = portfolioData?.investments || [];

  // Calculate score components (based on completed investments from projects)
  const successRateScore = (parseFloat(historyStats.success_rate || 0) / 100) * 30;
  const avgROI = parseFloat(historyStats.avg_roi || 0);
  const roiScore = Math.min(avgROI, 30) / 30 * 25;
  const totalCompletedInvestments = parseInt(historyStats.total_investments || 0);
  const experienceScore = Math.min(totalCompletedInvestments, 10) / 10 * 25;
  const totalHistoricalInvested = parseFloat(historyStats.total_invested || 0);
  const volumeScore = Math.min(totalHistoricalInvested / 10000000, 1) * 20;
  const investorScore = Math.round(successRateScore + roiScore + experienceScore + volumeScore);

  // Calculate portfolio summary
  const totalActiveInvested = positions?.reduce((sum, p) => sum + p.invested_amount_eur, 0) || 0;
  const avgIRR = positions?.length
    ? positions.reduce((sum, p) => sum + (p.expected_irr || 0), 0) / positions.filter(p => p.expected_irr).length
    : 0;
  const upcomingExits = positions?.filter(p => {
    if (!p.expected_exit_date) return false;
    const exitDate = new Date(p.expected_exit_date);
    const sixMonthsFromNow = new Date();
    sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6);
    return exitDate <= sixMonthsFromNow && exitDate >= new Date();
  }).length || 0;

  return (
    <DashboardLayout>
      <SEO title="Investment Portfolio | MoCap" description="View your investment positions and portfolio performance" />
      
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Investment Portfolio</h1>
          <p className="text-muted-foreground mt-1">
            Track your investments across all projects
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Invested</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalActiveInvested)}</div>
              <p className="text-xs text-muted-foreground">
                {positions?.length || 0} active positions
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Completed Invested</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalHistoricalInvested)}</div>
              <p className="text-xs text-muted-foreground">
                {totalCompletedInvestments} completed investments
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Avg. Expected IRR</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {avgIRR ? `${avgIRR.toFixed(1)}%` : '—'}
              </div>
              <p className="text-xs text-muted-foreground">
                {parseFloat(historyStats.success_rate || 0).toFixed(0)}% success rate
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Upcoming Exits</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{upcomingExits}</div>
              <p className="text-xs text-muted-foreground">
                Within next 6 months
              </p>
            </CardContent>
          </Card>

          {/* Investor Score Card - Clickable */}
          <Card 
            className="cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => setScoreDialogOpen(true)}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Investor Score</CardTitle>
              <BarChart3 className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{investorScore}%</div>
              <p className="text-xs text-muted-foreground">
                Click to see breakdown →
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Positions Table */}
        <Card>
          <CardHeader>
            <CardTitle>Investment Positions</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : error ? (
              <div className="text-center py-8 text-destructive">
                Error loading positions. Please try again.
              </div>
            ) : !positions || positions.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No investment positions yet.</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Contact a developer to get started with investments.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Project</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Instrument</TableHead>
                    <TableHead className="text-right">Invested</TableHead>
                    <TableHead className="text-right">Expected IRR</TableHead>
                    <TableHead>Exit Date</TableHead>
                    <TableHead>Risk Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {positions.map((position) => {
                    const risk = getRiskIndicator(position);
                    const RiskIcon = risk.icon;

                    return (
                      <TableRow key={position.id}>
                        <TableCell className="font-medium">
                          {position.project?.name || 'Unknown Project'}
                        </TableCell>
                        <TableCell>
                          {position.project 
                            ? `${position.project.location_city}, ${position.project.location_state}`
                            : '—'
                          }
                        </TableCell>
                        <TableCell>
                          <Badge variant={getInstrumentBadgeVariant(position.instrument_type)}>
                            {position.instrument_type.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(position.invested_amount_eur)}
                        </TableCell>
                        <TableCell className="text-right">
                          {position.expected_irr 
                            ? `${position.expected_irr.toFixed(1)}%`
                            : '—'
                          }
                        </TableCell>
                        <TableCell>
                          {position.expected_exit_date 
                            ? format(new Date(position.expected_exit_date), 'MMM yyyy')
                            : '—'
                          }
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={risk.color}
                            className="flex items-center gap-1 w-fit"
                          >
                            <RiskIcon className="h-3 w-3" />
                            {risk.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {position.project && (
                            <Button variant="ghost" size="sm" asChild>
                              <Link to={`/projects/${position.project.id}`}>
                                <ExternalLink className="h-4 w-4" />
                              </Link>
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Completed Investments (from Projects) */}
        {portfolioInvestments.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Completed Investments</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Project</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Invested</TableHead>
                    <TableHead className="text-right">Expected ROI</TableHead>
                    <TableHead className="text-right">Actual ROI</TableHead>
                    <TableHead>Completed</TableHead>
                    <TableHead>Result</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {portfolioInvestments.map((investment: any) => (
                    <TableRow key={investment.bid_id}>
                      <TableCell className="font-medium">{investment.name}</TableCell>
                      <TableCell>{investment.location_city}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{investment.investment_type || 'equity'}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(parseFloat(investment.investment_amount || 0))}
                      </TableCell>
                      <TableCell className="text-right">
                        {parseFloat(investment.expected_roi || 0).toFixed(1)}%
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={parseFloat(investment.actual_roi || 0) > 0 ? 'text-green-600' : 'text-red-600'}>
                          {parseFloat(investment.actual_roi || 0).toFixed(1)}%
                        </span>
                      </TableCell>
                      <TableCell>
                        {investment.actual_end_date 
                          ? format(new Date(investment.actual_end_date), 'MMM yyyy')
                          : investment.planned_end_date
                            ? format(new Date(investment.planned_end_date), 'MMM yyyy')
                            : '—'
                        }
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={investment.exit_result === 'profit' ? 'success' : investment.exit_result === 'loss' ? 'destructive' : 'secondary'}
                        >
                          {investment.exit_result || investment.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Score Breakdown Dialog */}
      <Dialog open={scoreDialogOpen} onOpenChange={setScoreDialogOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Score Breakdown
            </DialogTitle>
            <DialogDescription>
              Your score is calculated based on your historical investment performance
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-2 space-y-4">
            {/* Overall Score */}
            <div className="text-center p-4 bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg">
              <div className="text-4xl font-bold text-primary">{investorScore}%</div>
              <div className="text-xs text-muted-foreground mt-1">Overall Score</div>
            </div>

            {/* Score Components Table with Tooltips */}
            <TooltipProvider delayDuration={100}>
              <div className="border rounded-lg divide-y text-sm">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex justify-between p-3 cursor-help hover:bg-muted/50 transition-colors">
                      <span className="text-muted-foreground">Success Rate (30%)</span>
                      <span>
                        <span className="font-medium">{parseFloat(historyStats.success_rate || 0).toFixed(0)}%</span>
                        {' '}
                        <span className="text-primary">+{successRateScore.toFixed(1)}</span>
                      </span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" align="center" className="max-w-xs p-3">
                    <p className="font-semibold mb-1">Success Rate Calculation</p>
                    <p className="text-xs">
                      <strong>{parseFloat(historyStats.success_rate || 0).toFixed(0)}%</strong> = {historyStats.profitable_exits || 0} profitable exits ÷ {historyStats.total_exited || 0} total exited
                    </p>
                    <p className="text-xs mt-1">
                      <strong>+{successRateScore.toFixed(1)} pts</strong> = {parseFloat(historyStats.success_rate || 0).toFixed(0)}% × 0.30 (weight)
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Max: 30 points (at 100% success rate)</p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex justify-between p-3 cursor-help hover:bg-muted/50 transition-colors">
                      <span className="text-muted-foreground">Avg ROI (25%)</span>
                      <span>
                        <span className="font-medium">{avgROI.toFixed(1)}%</span>
                        {' '}
                        <span className="text-primary">+{roiScore.toFixed(1)}</span>
                      </span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" align="center" className="max-w-xs p-3">
                    <p className="font-semibold mb-1">Average ROI Calculation</p>
                    <p className="text-xs">
                      <strong>{avgROI.toFixed(1)}%</strong> = average return across all exited investments
                    </p>
                    <p className="text-xs mt-1">
                      <strong>+{roiScore.toFixed(1)} pts</strong> = min({avgROI.toFixed(1)}%, 30%) ÷ 30% × 25
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Max: 25 points (at 30%+ ROI)</p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex justify-between p-3 cursor-help hover:bg-muted/50 transition-colors">
                      <span className="text-muted-foreground">Experience (25%)</span>
                      <span>
                        <span className="font-medium">{totalCompletedInvestments}</span>
                        {' '}
                        <span className="text-primary">+{experienceScore.toFixed(1)}</span>
                      </span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" align="center" className="max-w-xs p-3">
                    <p className="font-semibold mb-1">Experience Calculation</p>
                    <p className="text-xs">
                      <strong>{totalCompletedInvestments}</strong> = total number of completed investments from projects
                    </p>
                    <p className="text-xs mt-1">
                      <strong>+{experienceScore.toFixed(1)} pts</strong> = min({totalCompletedInvestments}, 10) ÷ 10 × 25
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Max: 25 points (at 10+ investments). Having 6 investments gives you 60% of max (15 pts).
                    </p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex justify-between p-3 cursor-help hover:bg-muted/50 transition-colors">
                      <span className="text-muted-foreground">Volume (20%)</span>
                      <span>
                        <span className="font-medium">{formatCurrency(totalHistoricalInvested)}</span>
                        {' '}
                        <span className="text-primary">+{volumeScore.toFixed(1)}</span>
                      </span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" align="center" className="max-w-xs p-3">
                    <p className="font-semibold mb-1">Investment Volume Calculation</p>
                    <p className="text-xs">
                      <strong>{formatCurrency(totalHistoricalInvested)}</strong> = total amount invested in completed projects
                    </p>
                    <p className="text-xs mt-1">
                      <strong>+{volumeScore.toFixed(1)} pts</strong> = min({formatCurrency(totalHistoricalInvested)}, €10M) ÷ €10M × 20
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Max: 20 points (at €10M+ invested)</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </TooltipProvider>

            {/* Total Formula */}
            <div className="p-3 bg-muted/50 rounded-lg text-center">
              <div className="text-sm text-muted-foreground">
                {successRateScore.toFixed(1)} + {roiScore.toFixed(1)} + {experienceScore.toFixed(1)} + {volumeScore.toFixed(1)} = 
                <span className="font-bold text-primary ml-1">{investorScore}%</span>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setScoreDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
