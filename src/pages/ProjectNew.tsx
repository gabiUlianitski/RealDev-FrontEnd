import { useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SEO } from '@/components/SEO';
import { useCreateProject } from '@/hooks/useProjects';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  ArrowLeft, 
  Building2, 
  FileText, 
  PenLine, 
  Upload, 
  Sparkles, 
  CheckCircle2, 
  Loader2,
  FileSpreadsheet,
  FileIcon,
  AlertCircle,
  Edit3
} from 'lucide-react';
import { ai } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type CreationMode = 'select' | 'document' | 'manual';
type DocumentStep = 'upload' | 'processing' | 'review';

interface ExtractedData {
  project_name?: string;
  project_address?: string;
  location_city?: string;
  location_state?: string;
  total_land_area_sqm?: number;
  number_of_units?: number;
  total_project_cost_eur?: number;
  land_acquisition_cost_eur?: number;
  construction_cost_eur?: number;
  planning_permits_cost_eur?: number;
  marketing_sales_cost_eur?: number;
  financing_cost_eur?: number;
  contingency_eur?: number;
  expected_total_revenue_eur?: number;
  expected_sales_price_per_unit_eur?: number;
  expected_project_duration_months?: number;
  expected_irr_percent?: number;
  description?: string;
  [key: string]: any;
}

export default function ProjectNew() {
  const navigate = useNavigate();
  const createProject = useCreateProject();
  const { toast } = useToast();
  
  // Mode selection
  const [mode, setMode] = useState<CreationMode>('select');
  
  // Manual form state
  const [status, setStatus] = useState<string>('planning');

  // Document import state
  const [documentStep, setDocumentStep] = useState<DocumentStep>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [editableData, setEditableData] = useState<ExtractedData | null>(null);

  // File handling
  const handleFileSelect = useCallback((file: File) => {
    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    
    if (!validTypes.includes(file.type)) {
      toast({
        title: 'Invalid file type',
        description: 'Please upload a PDF, Excel, PowerPoint, or Word document.',
        variant: 'destructive',
      });
      return;
    }
    
    setSelectedFile(file);
  }, [toast]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  // Process document with AI
  const processDocument = async () => {
    if (!selectedFile) return;
    
    setIsProcessing(true);
    setDocumentStep('processing');
    
    try {
      const result = await ai.parseDocument(selectedFile);
      
      // Map AI response to our data structure
      const mapped: ExtractedData = {
        project_name: result.extractedData?.ProjectName || result.extractedData?.project_name,
        project_address: result.extractedData?.ProjectAddress || result.extractedData?.project_address,
        location_city: result.extractedData?.City || result.extractedData?.location_city,
        location_state: result.extractedData?.State || result.extractedData?.location_state,
        total_land_area_sqm: result.extractedData?.TotalLandArea || result.extractedData?.total_land_area_sqm,
        number_of_units: result.extractedData?.NumberOfUnits || result.extractedData?.number_of_units,
        total_project_cost_eur: result.extractedData?.TotalProjectCost || result.extractedData?.total_project_cost_eur,
        land_acquisition_cost_eur: result.extractedData?.LandAcquisitionCost || result.extractedData?.land_acquisition_cost_eur,
        construction_cost_eur: result.extractedData?.ConstructionCost || result.extractedData?.construction_cost_eur,
        planning_permits_cost_eur: result.extractedData?.PlanningAndPermitsCost || result.extractedData?.planning_permits_cost_eur,
        marketing_sales_cost_eur: result.extractedData?.MarketingAndSalesCost || result.extractedData?.marketing_sales_cost_eur,
        financing_cost_eur: result.extractedData?.FinancingCost || result.extractedData?.financing_cost_eur,
        contingency_eur: result.extractedData?.Contingency || result.extractedData?.contingency_eur,
        expected_total_revenue_eur: result.extractedData?.ExpectedTotalRevenue || result.extractedData?.expected_total_revenue_eur,
        expected_sales_price_per_unit_eur: result.extractedData?.ExpectedSalesPricePerUnit || result.extractedData?.expected_sales_price_per_unit_eur,
        expected_project_duration_months: result.extractedData?.ExpectedProjectDuration || result.extractedData?.expected_project_duration_months,
        expected_irr_percent: result.extractedData?.ExpectedIRR || result.extractedData?.expected_irr_percent,
        description: result.extractedData?.Description || result.extractedData?.description,
      };
      
      setExtractedData(mapped);
      setEditableData(mapped);
      setDocumentStep('review');
      
      toast({
        title: 'Document processed successfully',
        description: 'Review the extracted data and make any corrections before creating the project.',
      });
    } catch (error) {
      console.error('Error processing document:', error);
      toast({
        title: 'Failed to process document',
        description: error instanceof Error ? error.message : 'Please try again or use manual entry.',
        variant: 'destructive',
      });
      setDocumentStep('upload');
    } finally {
      setIsProcessing(false);
    }
  };

  // Create project from extracted data
  const handleCreateFromDocument = async () => {
    if (!editableData?.project_name) {
      toast({
        title: 'Project name required',
        description: 'Please enter a project name before creating.',
        variant: 'destructive',
      });
      return;
    }

    createProject.mutate({
      name: editableData.project_name,
      location_city: editableData.location_city || '',
      location_state: editableData.location_state || '',
      location_country: 'Germany',
      status: 'planning',
      description: editableData.description || null,
      total_budget_eur: editableData.total_project_cost_eur || null,
      hard_costs_eur: editableData.construction_cost_eur || null,
      soft_costs_eur: editableData.planning_permits_cost_eur || null,
      contingency_eur: editableData.contingency_eur || null,
    }, {
      onSuccess: (data) => {
        toast({
          title: 'Project created!',
          description: `${editableData.project_name} has been created from your document.`,
        });
        navigate(`/projects/${data.id}`);
      },
    });
  };

  // Manual form submit
  const handleManualSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    createProject.mutate({
      name: formData.get('name') as string,
      location_city: formData.get('location_city') as string,
      location_state: formData.get('location_state') as string,
      location_country: 'Germany',
      status: status as 'planning' | 'permitted' | 'under_construction' | 'completed' | 'sold',
      description: formData.get('description') as string || null,
      total_budget_eur: formData.get('total_budget') ? Number(formData.get('total_budget')) : null,
      hard_costs_eur: formData.get('hard_costs') ? Number(formData.get('hard_costs')) : null,
      soft_costs_eur: formData.get('soft_costs') ? Number(formData.get('soft_costs')) : null,
      contingency_eur: formData.get('contingency') ? Number(formData.get('contingency')) : null,
      start_date: formData.get('start_date') as string || null,
      planned_end_date: formData.get('planned_end_date') as string || null,
      permit_id: formData.get('permit_id') as string || null,
      kfw_program: formData.get('kfw_program') as string || null,
      esg_rating: formData.get('esg_rating') as string || null,
    }, {
      onSuccess: (data) => navigate(`/projects/${data.id}`),
    });
  };

  // Update editable field
  const updateField = (field: keyof ExtractedData, value: any) => {
    setEditableData(prev => prev ? { ...prev, [field]: value } : null);
  };

  // Get file icon
  const getFileIcon = (file: File) => {
    if (file.type.includes('pdf')) return <FileText className="h-8 w-8 text-red-500" />;
    if (file.type.includes('spreadsheet') || file.type.includes('excel')) return <FileSpreadsheet className="h-8 w-8 text-green-500" />;
    return <FileIcon className="h-8 w-8 text-blue-500" />;
  };

  // Render mode selection
  const renderModeSelection = () => (
    <div className="grid md:grid-cols-2 gap-6">
      {/* AI Document Import Option */}
      <Card 
        className={cn(
          "cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-[1.02] border-2",
          "bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-950/30 dark:to-indigo-950/30",
          "hover:border-violet-400 dark:hover:border-violet-500"
        )}
        onClick={() => setMode('document')}
      >
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 p-4 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg">
            <Sparkles className="h-10 w-10" />
          </div>
          <CardTitle className="text-2xl">AI Document Import</CardTitle>
          <CardDescription className="text-base">
            Upload a document and let AI extract project details automatically
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="flex flex-wrap justify-center gap-2">
            <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-full text-sm font-medium">PDF</span>
            <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-sm font-medium">Excel</span>
            <span className="px-3 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full text-sm font-medium">PowerPoint</span>
            <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium">Word</span>
          </div>
          <ul className="text-sm text-muted-foreground space-y-2">
            <li className="flex items-center gap-2 justify-center">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              Auto-extract financial data
            </li>
            <li className="flex items-center gap-2 justify-center">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              Review & edit before saving
            </li>
            <li className="flex items-center gap-2 justify-center">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              Save hours of manual entry
            </li>
          </ul>
          <Button className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700">
            <Upload className="h-4 w-4 mr-2" />
            Start with Document
          </Button>
        </CardContent>
      </Card>

      {/* Manual Entry Option */}
      <Card 
        className={cn(
          "cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-[1.02] border-2",
          "bg-gradient-to-br from-slate-50 to-gray-50 dark:from-slate-950/30 dark:to-gray-950/30",
          "hover:border-slate-400 dark:hover:border-slate-500"
        )}
        onClick={() => setMode('manual')}
      >
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 p-4 rounded-full bg-gradient-to-br from-slate-600 to-gray-700 text-white shadow-lg">
            <PenLine className="h-10 w-10" />
          </div>
          <CardTitle className="text-2xl">Manual Entry</CardTitle>
          <CardDescription className="text-base">
            Create a project by filling out the form step by step
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="flex flex-wrap justify-center gap-2">
            <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full text-sm font-medium">Basic Info</span>
            <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full text-sm font-medium">Budget</span>
            <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full text-sm font-medium">Timeline</span>
          </div>
          <ul className="text-sm text-muted-foreground space-y-2">
            <li className="flex items-center gap-2 justify-center">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              Full control over all fields
            </li>
            <li className="flex items-center gap-2 justify-center">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              Quick setup for simple projects
            </li>
            <li className="flex items-center gap-2 justify-center">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              Add details later
            </li>
          </ul>
          <Button variant="outline" className="w-full">
            <PenLine className="h-4 w-4 mr-2" />
            Start from Scratch
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  // Render document upload step
  const renderDocumentUpload = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-violet-500" />
          Upload Project Document
        </CardTitle>
        <CardDescription>
          Upload a PDF, Excel, PowerPoint, or Word document containing your project details
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Drop zone */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={cn(
            "border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300",
            isDragging 
              ? "border-violet-500 bg-violet-50 dark:bg-violet-950/30" 
              : "border-muted-foreground/25 hover:border-violet-400 hover:bg-violet-50/50 dark:hover:bg-violet-950/20",
            selectedFile && "border-green-500 bg-green-50 dark:bg-green-950/30"
          )}
        >
          {selectedFile ? (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-3">
                {getFileIcon(selectedFile)}
                <div className="text-left">
                  <p className="font-medium">{selectedFile.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setSelectedFile(null)}
              >
                Choose Different File
              </Button>
            </div>
          ) : (
            <>
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-lg font-medium mb-2">
                Drag & drop your document here
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                or click to browse
              </p>
              <input
                type="file"
                accept=".pdf,.xlsx,.xls,.pptx,.docx"
                onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                className="hidden"
                id="file-upload"
              />
              <Button asChild variant="outline">
                <label htmlFor="file-upload" className="cursor-pointer">
                  Browse Files
                </label>
              </Button>
            </>
          )}
        </div>

        {/* Supported formats */}
        <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <FileText className="h-4 w-4 text-red-500" /> PDF
          </span>
          <span className="flex items-center gap-1">
            <FileSpreadsheet className="h-4 w-4 text-green-500" /> Excel
          </span>
          <span className="flex items-center gap-1">
            <FileIcon className="h-4 w-4 text-orange-500" /> PowerPoint
          </span>
          <span className="flex items-center gap-1">
            <FileIcon className="h-4 w-4 text-blue-500" /> Word
          </span>
        </div>

        {/* Actions */}
        <div className="flex justify-between pt-4">
          <Button 
            variant="ghost" 
            onClick={() => {
              setMode('select');
              setSelectedFile(null);
            }}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <Button 
            onClick={processDocument}
            disabled={!selectedFile || isProcessing}
            className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Extract with AI
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  // Render processing state
  const renderProcessing = () => (
    <Card>
      <CardContent className="py-16 text-center">
        <div className="relative mx-auto w-24 h-24 mb-6">
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 animate-pulse"></div>
          <div className="absolute inset-2 rounded-full bg-background flex items-center justify-center">
            <Sparkles className="h-10 w-10 text-violet-500 animate-bounce" />
          </div>
        </div>
        <h3 className="text-xl font-semibold mb-2">AI is analyzing your document...</h3>
        <p className="text-muted-foreground mb-4">
          Extracting project details, financial data, and key information
        </p>
        <div className="flex justify-center gap-2">
          <span className="w-2 h-2 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: '0ms' }}></span>
          <span className="w-2 h-2 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: '150ms' }}></span>
          <span className="w-2 h-2 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: '300ms' }}></span>
        </div>
      </CardContent>
    </Card>
  );

  // Render review/edit extracted data
  const renderReview = () => (
    <div className="space-y-6">
      {/* Success banner */}
      <Card className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border-green-200 dark:border-green-800">
        <CardContent className="py-4 flex items-center gap-4">
          <CheckCircle2 className="h-8 w-8 text-green-500" />
          <div>
            <h3 className="font-semibold text-green-800 dark:text-green-200">Document Processed Successfully!</h3>
            <p className="text-sm text-green-600 dark:text-green-400">
              Review the extracted data below. You can edit any field before creating the project.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Edit3 className="h-4 w-4" />
            Basic Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ai-name">Project Name *</Label>
            <Input 
              id="ai-name" 
              value={editableData?.project_name || ''} 
              onChange={(e) => updateField('project_name', e.target.value)}
              placeholder="Project name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ai-address">Address</Label>
            <Input 
              id="ai-address" 
              value={editableData?.project_address || ''} 
              onChange={(e) => updateField('project_address', e.target.value)}
              placeholder="Project address"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ai-city">City</Label>
              <Input 
                id="ai-city" 
                value={editableData?.location_city || ''} 
                onChange={(e) => updateField('location_city', e.target.value)}
                placeholder="City"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ai-state">State</Label>
              <Input 
                id="ai-state" 
                value={editableData?.location_state || ''} 
                onChange={(e) => updateField('location_state', e.target.value)}
                placeholder="State"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ai-description">Description</Label>
            <Textarea 
              id="ai-description" 
              value={editableData?.description || ''} 
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Project description"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Financial Data */}
      <Card>
        <CardHeader>
          <CardTitle>Financial Data (Extracted)</CardTitle>
          <CardDescription>
            These values were extracted from your document
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ai-units">Number of Units</Label>
              <Input 
                id="ai-units" 
                type="number"
                value={editableData?.number_of_units || ''} 
                onChange={(e) => updateField('number_of_units', Number(e.target.value))}
                placeholder="Units"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ai-land-area">Land Area (sqm)</Label>
              <Input 
                id="ai-land-area" 
                type="number"
                value={editableData?.total_land_area_sqm || ''} 
                onChange={(e) => updateField('total_land_area_sqm', Number(e.target.value))}
                placeholder="Land area"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ai-total-cost">Total Project Cost (€)</Label>
            <Input 
              id="ai-total-cost" 
              type="number"
              value={editableData?.total_project_cost_eur || ''} 
              onChange={(e) => updateField('total_project_cost_eur', Number(e.target.value))}
              placeholder="Total cost"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ai-construction">Construction Cost (€)</Label>
              <Input 
                id="ai-construction" 
                type="number"
                value={editableData?.construction_cost_eur || ''} 
                onChange={(e) => updateField('construction_cost_eur', Number(e.target.value))}
                placeholder="Construction"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ai-land">Land Acquisition (€)</Label>
              <Input 
                id="ai-land" 
                type="number"
                value={editableData?.land_acquisition_cost_eur || ''} 
                onChange={(e) => updateField('land_acquisition_cost_eur', Number(e.target.value))}
                placeholder="Land cost"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ai-planning">Planning & Permits (€)</Label>
              <Input 
                id="ai-planning" 
                type="number"
                value={editableData?.planning_permits_cost_eur || ''} 
                onChange={(e) => updateField('planning_permits_cost_eur', Number(e.target.value))}
                placeholder="Planning"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ai-financing">Financing Cost (€)</Label>
              <Input 
                id="ai-financing" 
                type="number"
                value={editableData?.financing_cost_eur || ''} 
                onChange={(e) => updateField('financing_cost_eur', Number(e.target.value))}
                placeholder="Financing"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ai-contingency">Contingency (€)</Label>
              <Input 
                id="ai-contingency" 
                type="number"
                value={editableData?.contingency_eur || ''} 
                onChange={(e) => updateField('contingency_eur', Number(e.target.value))}
                placeholder="Contingency"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Expected Returns */}
      <Card>
        <CardHeader>
          <CardTitle>Expected Returns</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="ai-revenue">Expected Revenue (€)</Label>
            <Input 
              id="ai-revenue" 
              type="number"
              value={editableData?.expected_total_revenue_eur || ''} 
              onChange={(e) => updateField('expected_total_revenue_eur', Number(e.target.value))}
              placeholder="Revenue"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ai-irr">Expected IRR (%)</Label>
            <Input 
              id="ai-irr" 
              type="number"
              step="0.1"
              value={editableData?.expected_irr_percent || ''} 
              onChange={(e) => updateField('expected_irr_percent', Number(e.target.value))}
              placeholder="IRR"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ai-duration">Duration (months)</Label>
            <Input 
              id="ai-duration" 
              type="number"
              value={editableData?.expected_project_duration_months || ''} 
              onChange={(e) => updateField('expected_project_duration_months', Number(e.target.value))}
              placeholder="Duration"
            />
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-between">
        <Button 
          variant="ghost" 
          onClick={() => {
            setDocumentStep('upload');
            setExtractedData(null);
            setEditableData(null);
          }}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Upload Different Document
        </Button>
        <Button 
          onClick={handleCreateFromDocument}
          disabled={createProject.isPending || !editableData?.project_name}
          className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
        >
          {createProject.isPending ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Creating...
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Create Project
            </>
          )}
        </Button>
      </div>
    </div>
  );

  // Render manual form
  const renderManualForm = () => (
    <form onSubmit={handleManualSubmit} className="space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Project Name *</Label>
                <Input id="name" name="name" required placeholder="e.g. Riverside Apartments Munich" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location_city">City *</Label>
                  <Input id="location_city" name="location_city" required placeholder="e.g. Munich" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location_state">State *</Label>
                  <Input id="location_state" name="location_state" required placeholder="e.g. Bavaria" />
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
                <Textarea id="description" name="description" rows={3} placeholder="Project description..." />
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
                <Input id="total_budget" name="total_budget" type="number" placeholder="e.g. 50000000" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="hard_costs">Hard Costs (€)</Label>
                  <Input id="hard_costs" name="hard_costs" type="number" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="soft_costs">Soft Costs (€)</Label>
                  <Input id="soft_costs" name="soft_costs" type="number" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contingency">Contingency (€)</Label>
                  <Input id="contingency" name="contingency" type="number" />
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
                <Input id="start_date" name="start_date" type="date" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="planned_end_date">Planned End Date</Label>
                <Input id="planned_end_date" name="planned_end_date" type="date" />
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
                <Input id="permit_id" name="permit_id" placeholder="e.g. BG-2024-1234" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="kfw_program">KfW Program</Label>
                <Input id="kfw_program" name="kfw_program" placeholder="e.g. KfW 55" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="esg_rating">ESG Rating</Label>
                <Input id="esg_rating" name="esg_rating" placeholder="e.g. A+" />
              </div>
            </CardContent>
          </Card>

          {/* Submit */}
      <div className="flex justify-between">
        <Button type="button" variant="ghost" onClick={() => setMode('select')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div className="flex gap-4">
            <Button type="button" variant="outline" asChild>
              <Link to="/projects">Cancel</Link>
            </Button>
            <Button type="submit" disabled={createProject.isPending}>
              {createProject.isPending ? 'Creating...' : 'Create Project'}
            </Button>
        </div>
          </div>
        </form>
  );

  return (
    <DashboardLayout>
      <SEO title="New Project" />
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        {/* Header */}
        <div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Link>
          <h1 className="font-display text-3xl font-bold flex items-center gap-3">
            <Building2 className="h-8 w-8 text-primary" />
            Create New Project
          </h1>
          {mode === 'select' && (
            <p className="text-muted-foreground mt-2">
              Choose how you'd like to create your project
            </p>
          )}
        </div>

        {/* Content based on mode */}
        {mode === 'select' && renderModeSelection()}
        
        {mode === 'document' && (
          <>
            {documentStep === 'upload' && renderDocumentUpload()}
            {documentStep === 'processing' && renderProcessing()}
            {documentStep === 'review' && renderReview()}
          </>
        )}
        
        {mode === 'manual' && renderManualForm()}
      </div>
    </DashboardLayout>
  );
}
