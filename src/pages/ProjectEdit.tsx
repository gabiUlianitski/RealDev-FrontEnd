import { useState, useEffect } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SEO } from '@/components/SEO';
import { useProject, useUpdateProject } from '@/hooks/useProjects';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Building2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProjectEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: project, isLoading } = useProject(id!);
  const updateProject = useUpdateProject();
  
  const [status, setStatus] = useState<string>('planning');
  const [formData, setFormData] = useState({
    name: '',
    location_city: '',
    location_state: '',
    description: '',
    total_budget: '',
    hard_costs: '',
    soft_costs: '',
    contingency: '',
    start_date: '',
    planned_end_date: '',
    permit_id: '',
    kfw_program: '',
    esg_rating: '',
  });

  // Load project data into form
  useEffect(() => {
    if (project) {
      setStatus(project.status || 'planning');
      setFormData({
        name: project.name || '',
        location_city: project.location_city || '',
        location_state: project.location_state || '',
        description: project.description || '',
        total_budget: project.total_budget_eur ? String(project.total_budget_eur) : '',
        hard_costs: project.hard_costs_eur ? String(project.hard_costs_eur) : '',
        soft_costs: project.soft_costs_eur ? String(project.soft_costs_eur) : '',
        contingency: project.contingency_eur ? String(project.contingency_eur) : '',
        start_date: project.start_date ? project.start_date.split('T')[0] : '',
        planned_end_date: project.planned_end_date ? project.planned_end_date.split('T')[0] : '',
        permit_id: project.permit_id || '',
        kfw_program: project.kfw_program || '',
        esg_rating: project.esg_rating || '',
      });
    }
  }, [project]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!id) return;

    updateProject.mutate({
      id,
      name: formData.name,
      location_city: formData.location_city,
      location_state: formData.location_state,
      location_country: 'Germany',
      status: status as 'planning' | 'permitted' | 'fundraising' | 'under_construction' | 'completed' | 'sold',
      description: formData.description || null,
      total_budget_eur: formData.total_budget ? Number(formData.total_budget) : null,
      hard_costs_eur: formData.hard_costs ? Number(formData.hard_costs) : null,
      soft_costs_eur: formData.soft_costs ? Number(formData.soft_costs) : null,
      contingency_eur: formData.contingency ? Number(formData.contingency) : null,
      start_date: formData.start_date || null,
      planned_end_date: formData.planned_end_date || null,
      permit_id: formData.permit_id || null,
      kfw_program: formData.kfw_program || null,
      esg_rating: formData.esg_rating || null,
    }, {
      onSuccess: () => navigate(`/projects/${id}`),
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto space-y-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </DashboardLayout>
    );
  }

  if (!project) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <Building2 className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 font-display text-lg font-semibold">Project not found</h3>
          <Button asChild className="mt-6" variant="outline">
            <Link to="/projects">Back to Projects</Link>
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <SEO title={`Edit ${project.name}`} />
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
        {/* Header */}
        <div>
          <Link
            to={`/projects/${id}`}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Project
          </Link>
          <h1 className="font-display text-3xl font-bold flex items-center gap-3">
            <Building2 className="h-8 w-8 text-primary" />
            Edit Project
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Project Name *</Label>
                <Input 
                  id="name" 
                  name="name" 
                  required 
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Riverside Apartments Munich" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location_city">City *</Label>
                  <Input 
                    id="location_city" 
                    name="location_city" 
                    required 
                    value={formData.location_city}
                    onChange={handleInputChange}
                    placeholder="e.g. Munich" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location_state">State *</Label>
                  <Input 
                    id="location_state" 
                    name="location_state" 
                    required 
                    value={formData.location_state}
                    onChange={handleInputChange}
                    placeholder="e.g. Bavaria" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="planning">Planning</SelectItem>
                    <SelectItem value="permitted">Permitted</SelectItem>
                    <SelectItem value="fundraising">Fundraising</SelectItem>
                    <SelectItem value="under_construction">Under Construction</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="sold">Sold</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea 
                  id="description" 
                  name="description" 
                  rows={3} 
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Project description..." 
                />
              </div>
            </CardContent>
          </Card>

          {/* Budget */}
          <Card>
            <CardHeader>
              <CardTitle>Budget</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="total_budget">Total Budget (€)</Label>
                <Input 
                  id="total_budget" 
                  name="total_budget" 
                  type="number" 
                  value={formData.total_budget}
                  onChange={handleInputChange}
                  placeholder="e.g. 50000000" 
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="hard_costs">Hard Costs (€)</Label>
                  <Input 
                    id="hard_costs" 
                    name="hard_costs" 
                    type="number" 
                    value={formData.hard_costs}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="soft_costs">Soft Costs (€)</Label>
                  <Input 
                    id="soft_costs" 
                    name="soft_costs" 
                    type="number" 
                    value={formData.soft_costs}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contingency">Contingency (€)</Label>
                  <Input 
                    id="contingency" 
                    name="contingency" 
                    type="number" 
                    value={formData.contingency}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">Start Date</Label>
                <Input 
                  id="start_date" 
                  name="start_date" 
                  type="date" 
                  value={formData.start_date}
                  onChange={handleInputChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="planned_end_date">Planned End Date</Label>
                <Input 
                  id="planned_end_date" 
                  name="planned_end_date" 
                  type="date" 
                  value={formData.planned_end_date}
                  onChange={handleInputChange}
                />
              </div>
            </CardContent>
          </Card>

          {/* German Compliance */}
          <Card>
            <CardHeader>
              <CardTitle>Compliance & ESG</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="permit_id">Permit ID</Label>
                <Input 
                  id="permit_id" 
                  name="permit_id" 
                  value={formData.permit_id}
                  onChange={handleInputChange}
                  placeholder="e.g. BG-2024-1234" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="kfw_program">KfW Program</Label>
                <Input 
                  id="kfw_program" 
                  name="kfw_program" 
                  value={formData.kfw_program}
                  onChange={handleInputChange}
                  placeholder="e.g. KfW 55" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="esg_rating">ESG Rating</Label>
                <Input 
                  id="esg_rating" 
                  name="esg_rating" 
                  value={formData.esg_rating}
                  onChange={handleInputChange}
                  placeholder="e.g. A+" 
                />
              </div>
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" asChild>
              <Link to={`/projects/${id}`}>Cancel</Link>
            </Button>
            <Button type="submit" disabled={updateProject.isPending}>
              {updateProject.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
