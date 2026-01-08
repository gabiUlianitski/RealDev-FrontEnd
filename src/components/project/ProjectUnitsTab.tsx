import { useState } from 'react';
import { useUnits, useCreateUnit, useUpdateUnit, useDeleteUnit } from '@/hooks/useUnits';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBadge } from '@/components/ui/status-badge';
import { Plus, Trash2, Home } from 'lucide-react';

interface ProjectUnitsTabProps {
  projectId: string;
  canEdit: boolean;
}

export function ProjectUnitsTab({ projectId, canEdit }: ProjectUnitsTabProps) {
  const { data: units, isLoading } = useUnits(projectId);
  const createUnit = useCreateUnit();
  const updateUnit = useUpdateUnit();
  const deleteUnit = useDeleteUnit();
  const [dialogOpen, setDialogOpen] = useState(false);

  const formatCurrency = (amount: number | null) => {
    if (!amount) return '—';
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'available': return 'success';
      case 'reserved': return 'warning';
      case 'sold': return 'default';
      default: return 'default';
    }
  };

  const totals = units?.reduce(
    (acc, unit) => ({
      total: acc.total + 1,
      sold: acc.sold + (unit.status === 'sold' ? 1 : 0),
      reserved: acc.reserved + (unit.status === 'reserved' ? 1 : 0),
      revenue: acc.revenue + (unit.status === 'sold' && unit.list_price_eur ? unit.list_price_eur : 0),
      targetRevenue: acc.targetRevenue + (unit.list_price_eur || 0),
    }),
    { total: 0, sold: 0, reserved: 0, revenue: 0, targetRevenue: 0 }
  ) || { total: 0, sold: 0, reserved: 0, revenue: 0, targetRevenue: 0 };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createUnit.mutate({
      project_id: projectId,
      unit_number: formData.get('unit_number') as string,
      unit_type: formData.get('unit_type') as 'apartment' | 'retail' | 'office' | 'parking',
      floor: formData.get('floor') ? Number(formData.get('floor')) : null,
      size_sqm: formData.get('size_sqm') ? Number(formData.get('size_sqm')) : null,
      list_price_eur: formData.get('list_price_eur') ? Number(formData.get('list_price_eur')) : null,
      status: 'available',
    }, {
      onSuccess: () => setDialogOpen(false),
    });
  };

  const handleStatusChange = (unitId: string, newStatus: string) => {
    updateUnit.mutate({
      id: unitId,
      status: newStatus as 'available' | 'reserved' | 'sold',
    });
  };

  if (isLoading) {
    return <Skeleton className="h-64 w-full rounded-xl" />;
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Total Units</div>
            <div className="text-2xl font-bold">{totals.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Sold</div>
            <div className="text-2xl font-bold text-emerald-500">
              {totals.sold} ({totals.total > 0 ? Math.round((totals.sold / totals.total) * 100) : 0}%)
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Reserved</div>
            <div className="text-2xl font-bold text-amber-500">{totals.reserved}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Revenue vs Target</div>
            <div className="text-2xl font-bold">
              {formatCurrency(totals.revenue)} / {formatCurrency(totals.targetRevenue)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Units Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Home className="h-5 w-5 text-primary" />
            Units
          </CardTitle>
          {canEdit && (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Unit
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Unit</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="unit_number">Unit Number</Label>
                      <Input id="unit_number" name="unit_number" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="unit_type">Type</Label>
                      <Select name="unit_type" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="apartment">Apartment</SelectItem>
                          <SelectItem value="retail">Retail</SelectItem>
                          <SelectItem value="office">Office</SelectItem>
                          <SelectItem value="parking">Parking</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="floor">Floor</Label>
                      <Input id="floor" name="floor" type="number" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="size_sqm">Size (sqm)</Label>
                      <Input id="size_sqm" name="size_sqm" type="number" step="0.01" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="list_price_eur">List Price (€)</Label>
                    <Input id="list_price_eur" name="list_price_eur" type="number" />
                  </div>
                  <Button type="submit" className="w-full" disabled={createUnit.isPending}>
                    {createUnit.isPending ? 'Adding...' : 'Add Unit'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </CardHeader>
        <CardContent>
          {units && units.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Unit</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Floor</TableHead>
                  <TableHead className="text-right">Size</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead>Status</TableHead>
                  {canEdit && <TableHead className="w-12" />}
                </TableRow>
              </TableHeader>
              <TableBody>
                {units.map((unit) => (
                  <TableRow key={unit.id}>
                    <TableCell className="font-medium">{unit.unit_number}</TableCell>
                    <TableCell className="capitalize">{unit.unit_type}</TableCell>
                    <TableCell>{unit.floor ?? '—'}</TableCell>
                    <TableCell className="text-right">{unit.size_sqm ? `${unit.size_sqm} m²` : '—'}</TableCell>
                    <TableCell className="text-right">{formatCurrency(unit.list_price_eur)}</TableCell>
                    <TableCell>
                      {canEdit ? (
                        <Select
                          value={unit.status}
                          onValueChange={(value) => handleStatusChange(unit.id, value)}
                        >
                          <SelectTrigger className="w-28">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="available">Available</SelectItem>
                            <SelectItem value="reserved">Reserved</SelectItem>
                            <SelectItem value="sold">Sold</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <StatusBadge variant={getStatusVariant(unit.status)}>
                          {unit.status}
                        </StatusBadge>
                      )}
                    </TableCell>
                    {canEdit && (
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteUnit.mutate({ id: unit.id, projectId })}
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
              No units yet.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
