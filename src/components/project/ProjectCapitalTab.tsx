import { useState } from 'react';
import { useCapitalStack, useCreateCapitalStack, useDeleteCapitalStack } from '@/hooks/useCapitalStack';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Trash2, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';

interface ProjectCapitalTabProps {
  projectId: string;
  canEdit: boolean;
}

export function ProjectCapitalTab({ projectId, canEdit }: ProjectCapitalTabProps) {
  const { data: capitalStack, isLoading } = useCapitalStack(projectId);
  const createCapital = useCreateCapitalStack();
  const deleteCapital = useDeleteCapitalStack();
  const [dialogOpen, setDialogOpen] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const totals = capitalStack?.reduce(
    (acc, item) => ({
      committed: acc.committed + item.committed_amount_eur,
      drawn: acc.drawn + item.drawn_amount_eur,
    }),
    { committed: 0, drawn: 0 }
  ) || { committed: 0, drawn: 0 };

  const typeColors: Record<string, string> = {
    equity: 'bg-emerald-500',
    mezzanine_debt: 'bg-amber-500',
    senior_debt: 'bg-blue-500',
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createCapital.mutate({
      project_id: projectId,
      provider_name: formData.get('provider_name') as string,
      type: formData.get('type') as 'equity' | 'mezzanine_debt' | 'senior_debt',
      committed_amount_eur: Number(formData.get('committed_amount')),
      drawn_amount_eur: Number(formData.get('drawn_amount') || 0),
      interest_rate: formData.get('interest_rate') ? Number(formData.get('interest_rate')) : null,
      maturity_date: formData.get('maturity_date') as string || null,
      notes: formData.get('notes') as string || null,
    }, {
      onSuccess: () => setDialogOpen(false),
    });
  };

  if (isLoading) {
    return <Skeleton className="h-64 w-full rounded-xl" />;
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Total Committed</div>
            <div className="text-2xl font-bold">{formatCurrency(totals.committed)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Total Drawn</div>
            <div className="text-2xl font-bold">{formatCurrency(totals.drawn)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Remaining</div>
            <div className="text-2xl font-bold">{formatCurrency(totals.committed - totals.drawn)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Capital Stack Visualization */}
      {capitalStack && capitalStack.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Capital Structure</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-8 w-full overflow-hidden rounded-lg">
              {capitalStack.map((item) => (
                <div
                  key={item.id}
                  className={`${typeColors[item.type]} transition-all`}
                  style={{ width: `${(item.committed_amount_eur / totals.committed) * 100}%` }}
                  title={`${item.provider_name}: ${formatCurrency(item.committed_amount_eur)}`}
                />
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-4">
              {Object.entries(typeColors).map(([type, color]) => (
                <div key={type} className="flex items-center gap-2">
                  <div className={`h-3 w-3 rounded-full ${color}`} />
                  <span className="text-sm capitalize">{type.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <TrendingUp className="h-5 w-5 text-primary" />
            Capital Stack
          </CardTitle>
          {canEdit && (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Capital
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Capital Stack Item</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="provider_name">Provider Name</Label>
                    <Input id="provider_name" name="provider_name" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="type">Type</Label>
                    <Select name="type" required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="equity">Equity</SelectItem>
                        <SelectItem value="mezzanine_debt">Mezzanine Debt</SelectItem>
                        <SelectItem value="senior_debt">Senior Debt</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="committed_amount">Committed (€)</Label>
                      <Input id="committed_amount" name="committed_amount" type="number" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="drawn_amount">Drawn (€)</Label>
                      <Input id="drawn_amount" name="drawn_amount" type="number" defaultValue={0} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="interest_rate">Interest Rate (%)</Label>
                      <Input id="interest_rate" name="interest_rate" type="number" step="0.01" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="maturity_date">Maturity Date</Label>
                      <Input id="maturity_date" name="maturity_date" type="date" />
                    </div>
                  </div>
                  <Button type="submit" className="w-full" disabled={createCapital.isPending}>
                    {createCapital.isPending ? 'Adding...' : 'Add Capital'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </CardHeader>
        <CardContent>
          {capitalStack && capitalStack.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Provider</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Committed</TableHead>
                  <TableHead className="text-right">Drawn</TableHead>
                  <TableHead className="text-right">Rate</TableHead>
                  <TableHead>Maturity</TableHead>
                  {canEdit && <TableHead className="w-12" />}
                </TableRow>
              </TableHeader>
              <TableBody>
                {capitalStack.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.provider_name}</TableCell>
                    <TableCell className="capitalize">{item.type.replace('_', ' ')}</TableCell>
                    <TableCell className="text-right">{formatCurrency(item.committed_amount_eur)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(item.drawn_amount_eur)}</TableCell>
                    <TableCell className="text-right">{item.interest_rate ? `${item.interest_rate}%` : '—'}</TableCell>
                    <TableCell>
                      {item.maturity_date ? format(new Date(item.maturity_date), 'MMM yyyy') : '—'}
                    </TableCell>
                    {canEdit && (
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteCapital.mutate({ id: item.id, projectId })}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              No capital stack items yet.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
