import { useState, useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useFinancialModel, useUpdateFinancialModel } from '@/hooks/useFinancialModel';
import { Loader2, Save, Calculator, Settings2 } from 'lucide-react';
import { TimelineVisualization } from './TimelineVisualization';
import { DraggableFieldManager, AVAILABLE_FIELDS, FieldDefinition, CalculatedField } from './DraggableFieldManager';
import { CostBudgetBreakdown } from './CostBudgetBreakdown';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface AssumptionsFormProps {
  projectId: string;
  onSave?: () => void;
}

interface FormData {
  // Project Basics - Timeline
  project_start_date: string;
  construction_start_date: string;
  commissioning_date: string;
  rental_start_date: string;
  rental_stop_date: string;
  sales_start_date: string;
  sales_end_date: string;
  project_end_date: string;
  
  // General Construction Information
  project_type: string;
  land_area_sqm: number;
  gross_area_sqm: number; // GBA
  total_living_area_sqm: number;
  num_living_units: number;
  total_commercial_area_sqm: number;
  num_commercial_units: number;
  total_parking_lots: number;
  total_garages: number;
  net_usable_area_sqm: number; // Calculated, read-only
  
  // Acquisition Costs
  purchase_price_eur: number;
  notary_fees_percent: number;
  land_register_percent: number;
  brokerage_fees_percent: number;
  taxes_percent: number;
  
  // Construction Costs (stored in financial_model_data)
  planning_cost_per_sqm: number;
  surveys_cost_per_sqm: number;
  design_approvals_cost_per_sqm: number;
  due_diligence_cost_per_sqm: number;
  renovation_cost_per_sqm: number;
  
  // Cost Budget Breakdown - Acquisition
  planning_cost_eur: number;
  project_expend_cost_eur: number;
  project_management_cost_eur: number;
  legal_fees_cost_eur: number;
  due_diligence_cost_eur: number;
  environmental_assessment_cost_eur: number;
  survey_costs_eur: number;
  valuation_cost_eur: number;
  consulting_cost_eur: number;
  other_acquisition_cost_eur: number;
  
  // Financing
  bank_repayment_period: number;
  interest_rate: number;
  loan_amount: number;
  equity_amount: number;
}

// Default visible fields (the 3 required fields)
const DEFAULT_VISIBLE_FIELDS = ['land_area_sqm', 'total_living_area_sqm', 'total_commercial_area_sqm'];

export function AssumptionsForm({ projectId, onSave }: AssumptionsFormProps) {
  const { data: financialModel, isLoading } = useFinancialModel(projectId);
  const updateMutation = useUpdateFinancialModel();
  const [visibleFields, setVisibleFields] = useState<string[]>(DEFAULT_VISIBLE_FIELDS);
  const [columnsPerRow, setColumnsPerRow] = useState<number>(2);
  const [calculatedFields, setCalculatedFields] = useState<CalculatedField[]>([]);
  const [isFieldManagerOpen, setIsFieldManagerOpen] = useState(false);
  const [acquisitionVisibleFields, setAcquisitionVisibleFields] = useState<string[]>(['planning', 'project_expend', 'project_management']);
  const [acquisitionCalculatedFields, setAcquisitionCalculatedFields] = useState<CalculatedField[]>([]);
  
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors, isDirty },
  } = useForm<FormData>({
    defaultValues: {
      project_start_date: '',
      construction_start_date: '',
      commissioning_date: '',
      rental_start_date: '',
      rental_stop_date: '',
      sales_start_date: '',
      sales_end_date: '',
      project_end_date: '',
      project_type: '',
      land_area_sqm: 0,
      gross_area_sqm: 0,
      total_living_area_sqm: 0,
      num_living_units: 0,
      total_commercial_area_sqm: 0,
      num_commercial_units: 0,
      total_parking_lots: 0,
      total_garages: 0,
      net_usable_area_sqm: 0, // Will be calculated
      purchase_price_eur: 0,
      notary_fees_percent: 0,
      land_register_percent: 0,
      brokerage_fees_percent: 0,
      planning_cost_eur: 0,
      project_expend_cost_eur: 0,
      project_management_cost_eur: 0,
      legal_fees_cost_eur: 0,
      due_diligence_cost_eur: 0,
      environmental_assessment_cost_eur: 0,
      survey_costs_eur: 0,
      valuation_cost_eur: 0,
      consulting_cost_eur: 0,
      other_acquisition_cost_eur: 0,
      taxes_percent: 0,
      planning_cost_per_sqm: 0,
      surveys_cost_per_sqm: 0,
      design_approvals_cost_per_sqm: 0,
      due_diligence_cost_per_sqm: 0,
      renovation_cost_per_sqm: 0,
      bank_repayment_period: 0,
      interest_rate: 0,
      loan_amount: 0,
      equity_amount: 0,
    },
    mode: 'onChange',
  });

  // Watch values for calculations and validation
  const watchedValues = watch();

  // Register date fields with validation
  useEffect(() => {
    register('project_start_date', { 
      required: 'Project start date is required' 
    });
    register('project_end_date', { 
      required: 'Project end date is required',
      validate: (value) => {
        const projectStart = getValues('project_start_date');
        if (!projectStart) return true;
        if (value && new Date(value) <= new Date(projectStart)) {
          return 'Project end date must be after project start date';
        }
        return true;
      }
    });
    register('rental_stop_date', {
      validate: (value) => {
        if (!value) return true;
        const rentalStart = getValues('rental_start_date');
        if (!rentalStart) return true;
        if (new Date(value) <= new Date(rentalStart)) {
          return 'Rental stop date must be after rental start date';
        }
        return true;
      }
    });
    register('sales_end_date', {
      validate: (value) => {
        if (!value) return true;
        const salesStart = getValues('sales_start_date');
        if (!salesStart) return true;
        if (new Date(value) <= new Date(salesStart)) {
          return 'Sales end date must be after sales start date';
        }
        return true;
      }
    });
  }, [register, getValues]);

  // Load data when financial model is fetched
  useEffect(() => {
    if (financialModel) {
      // Load direct columns
      if (financialModel.project_start_date) {
        setValue('project_start_date', financialModel.project_start_date);
      }
      if (financialModel.project_end_date) {
        setValue('project_end_date', financialModel.project_end_date);
      }
      if (financialModel.net_usable_area_sqm) {
        setValue('net_usable_area_sqm', financialModel.net_usable_area_sqm);
      }
      if (financialModel.gross_area_sqm) {
        setValue('gross_area_sqm', financialModel.gross_area_sqm);
      }
      if (financialModel.purchase_price_eur) {
        setValue('purchase_price_eur', financialModel.purchase_price_eur);
      }
      
      // Load from financial_model_data if exists
      if (financialModel.financial_model_data) {
        const data = financialModel.financial_model_data;
        
        // Load visible fields configuration
        if (data.visible_fields && Array.isArray(data.visible_fields)) {
          setVisibleFields(data.visible_fields);
        }
        
        // Load columns per row configuration
        if (data.columns_per_row && typeof data.columns_per_row === 'number') {
          setColumnsPerRow(data.columns_per_row);
        }
        
        // Load calculated fields configuration
        if (data.calculated_fields && Array.isArray(data.calculated_fields)) {
          setCalculatedFields(data.calculated_fields);
        }
        
        // Timeline
        if (data.timeline) {
          if (data.timeline.construction_start_date) setValue('construction_start_date', data.timeline.construction_start_date);
          if (data.timeline.commissioning_date) setValue('commissioning_date', data.timeline.commissioning_date);
          if (data.timeline.rental_start_date) setValue('rental_start_date', data.timeline.rental_start_date);
          if (data.timeline.rental_stop_date) setValue('rental_stop_date', data.timeline.rental_stop_date);
          if (data.timeline.sales_start_date) setValue('sales_start_date', data.timeline.sales_start_date);
          if (data.timeline.sales_end_date) setValue('sales_end_date', data.timeline.sales_end_date);
        }
        
        // Assumptions
        if (data.assumptions) {
          // General construction info
          if (data.assumptions.project_type) setValue('project_type', data.assumptions.project_type);
          if (data.assumptions.land_area_sqm) setValue('land_area_sqm', data.assumptions.land_area_sqm);
          if (data.assumptions.total_living_area_sqm) setValue('total_living_area_sqm', data.assumptions.total_living_area_sqm);
          if (data.assumptions.num_living_units) setValue('num_living_units', data.assumptions.num_living_units);
          if (data.assumptions.total_commercial_area_sqm) setValue('total_commercial_area_sqm', data.assumptions.total_commercial_area_sqm);
          if (data.assumptions.num_commercial_units) setValue('num_commercial_units', data.assumptions.num_commercial_units);
          if (data.assumptions.total_parking_lots) setValue('total_parking_lots', data.assumptions.total_parking_lots);
          if (data.assumptions.total_garages) setValue('total_garages', data.assumptions.total_garages);
          
          // Acquisition
          if (data.assumptions.acquisition) {
            if (data.assumptions.acquisition.notary_fees_percent) setValue('notary_fees_percent', data.assumptions.acquisition.notary_fees_percent);
            if (data.assumptions.acquisition.land_register_percent) setValue('land_register_percent', data.assumptions.acquisition.land_register_percent);
            if (data.assumptions.acquisition.brokerage_fees_percent) setValue('brokerage_fees_percent', data.assumptions.acquisition.brokerage_fees_percent);
            if (data.assumptions.acquisition.taxes_percent) setValue('taxes_percent', data.assumptions.acquisition.taxes_percent);
          }
          
          // Construction
          if (data.assumptions.construction) {
            if (data.assumptions.construction.planning_cost_per_sqm) setValue('planning_cost_per_sqm', data.assumptions.construction.planning_cost_per_sqm);
            if (data.assumptions.construction.surveys_cost_per_sqm) setValue('surveys_cost_per_sqm', data.assumptions.construction.surveys_cost_per_sqm);
            if (data.assumptions.construction.design_approvals_cost_per_sqm) setValue('design_approvals_cost_per_sqm', data.assumptions.construction.design_approvals_cost_per_sqm);
            if (data.assumptions.construction.due_diligence_cost_per_sqm) setValue('due_diligence_cost_per_sqm', data.assumptions.construction.due_diligence_cost_per_sqm);
            if (data.assumptions.construction.renovation_cost_per_sqm) setValue('renovation_cost_per_sqm', data.assumptions.construction.renovation_cost_per_sqm);
          }
          
          // Financing
          if (data.assumptions.financing) {
            if (data.assumptions.financing.bank_repayment_period) setValue('bank_repayment_period', data.assumptions.financing.bank_repayment_period);
            if (data.assumptions.financing.interest_rate) setValue('interest_rate', data.assumptions.financing.interest_rate);
            if (data.assumptions.financing.loan_amount) setValue('loan_amount', data.assumptions.financing.loan_amount);
            if (data.assumptions.financing.equity_amount) setValue('equity_amount', data.assumptions.financing.equity_amount);
          }
          
          // Cost Budget Breakdown
          if (data.cost_budget_breakdown?.acquisition) {
            if (data.cost_budget_breakdown.acquisition.planning_cost_eur) setValue('planning_cost_eur', data.cost_budget_breakdown.acquisition.planning_cost_eur);
            if (data.cost_budget_breakdown.acquisition.project_expend_cost_eur) setValue('project_expend_cost_eur', data.cost_budget_breakdown.acquisition.project_expend_cost_eur);
            if (data.cost_budget_breakdown.acquisition.project_management_cost_eur) setValue('project_management_cost_eur', data.cost_budget_breakdown.acquisition.project_management_cost_eur);
            if (data.cost_budget_breakdown.acquisition.visible_fields && Array.isArray(data.cost_budget_breakdown.acquisition.visible_fields)) {
              setAcquisitionVisibleFields(data.cost_budget_breakdown.acquisition.visible_fields);
            }
          }
        }
      }
    }
  }, [financialModel, setValue]);
  
  // Calculate Net Usable Area (read-only, always calculated)
  const netUsableArea = (watchedValues.total_living_area_sqm || 0) + (watchedValues.total_commercial_area_sqm || 0);
  
  // Update net_usable_area_sqm whenever living or commercial area changes
  useEffect(() => {
    if (watchedValues.total_living_area_sqm !== undefined || watchedValues.total_commercial_area_sqm !== undefined) {
      setValue('net_usable_area_sqm', netUsableArea, { shouldValidate: false });
    }
  }, [watchedValues.total_living_area_sqm, watchedValues.total_commercial_area_sqm, netUsableArea, setValue]);
  
  // Acquisition costs
  const purchasePrice = watchedValues.purchase_price_eur || 0;
  const notaryFeesEur = (purchasePrice * (watchedValues.notary_fees_percent || 0)) / 100;
  const landRegisterEur = (purchasePrice * (watchedValues.land_register_percent || 0)) / 100;
  const brokerageFeesEur = (purchasePrice * (watchedValues.brokerage_fees_percent || 0)) / 100;
  const taxesEur = (purchasePrice * (watchedValues.taxes_percent || 0)) / 100;
  const totalRelatedCosts = notaryFeesEur + landRegisterEur + brokerageFeesEur + taxesEur;
  const totalAcquisition = purchasePrice + totalRelatedCosts;
  
  // Construction costs (per sqm * net usable area)
  const planningCostEur = (watchedValues.planning_cost_per_sqm || 0) * netUsableArea;
  const surveysCostEur = (watchedValues.surveys_cost_per_sqm || 0) * netUsableArea;
  const designApprovalsCostEur = (watchedValues.design_approvals_cost_per_sqm || 0) * netUsableArea;
  const dueDiligenceCostEur = (watchedValues.due_diligence_cost_per_sqm || 0) * netUsableArea;
  const renovationCostEur = (watchedValues.renovation_cost_per_sqm || 0) * netUsableArea;
  const totalConstruction = planningCostEur + surveysCostEur + designApprovalsCostEur + dueDiligenceCostEur + renovationCostEur;
  
  const totalFinancing = (watchedValues.loan_amount || 0) + (watchedValues.equity_amount || 0);
  const pricePerSqm = purchasePrice && netUsableArea
    ? purchasePrice / netUsableArea
    : 0;
  
  const acquisitionCostPerSqm = totalAcquisition && netUsableArea
    ? totalAcquisition / netUsableArea
    : 0;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const onSubmit = async (data: FormData) => {
    try {
      // Prepare financial_model_data structure matching Excel structure
      const financialModelData = {
        timeline: {
          project_start_date: data.project_start_date || null,
          construction_start_date: data.construction_start_date || null,
          commissioning_date: data.commissioning_date || null,
          rental_start_date: data.rental_start_date || null,
          rental_stop_date: data.rental_stop_date || null,
          sales_start_date: data.sales_start_date || null,
          sales_end_date: data.sales_end_date || null,
          project_end_date: data.project_end_date || null,
        },
        visible_fields: visibleFields, // Save field configuration
        columns_per_row: columnsPerRow, // Save columns per row configuration
        calculated_fields: calculatedFields, // Save calculated fields configuration
        assumptions: {
          project_type: data.project_type || null,
          land_area_sqm: data.land_area_sqm || null,
          total_living_area_sqm: data.total_living_area_sqm || null,
          num_living_units: data.num_living_units || null,
          total_commercial_area_sqm: data.total_commercial_area_sqm || null,
          num_commercial_units: data.num_commercial_units || null,
          total_parking_lots: data.total_parking_lots || null,
          total_garages: data.total_garages || null,
          acquisition: {
            purchase_price_eur: data.purchase_price_eur,
            notary_fees_percent: data.notary_fees_percent || 0,
            land_register_percent: data.land_register_percent || 0,
            brokerage_fees_percent: data.brokerage_fees_percent || 0,
            taxes_percent: data.taxes_percent || 0,
            notary_fees_eur: notaryFeesEur,
            land_register_eur: landRegisterEur,
            brokerage_fees_eur: brokerageFeesEur,
            taxes_eur: taxesEur,
            total_related_costs_eur: totalRelatedCosts,
            total_acquisition_eur: totalAcquisition,
            purchase_price_per_sqm: pricePerSqm,
            acquisition_cost_per_sqm: acquisitionCostPerSqm,
          },
          cost_budget_breakdown: {
            acquisition: {
              planning_cost_eur: data.planning_cost_eur || 0,
              project_expend_cost_eur: data.project_expend_cost_eur || 0,
              project_management_cost_eur: data.project_management_cost_eur || 0,
              visible_fields: acquisitionVisibleFields,
            },
          },
          construction: {
            planning_cost_per_sqm: data.planning_cost_per_sqm || 0,
            surveys_cost_per_sqm: data.surveys_cost_per_sqm || 0,
            design_approvals_cost_per_sqm: data.design_approvals_cost_per_sqm || 0,
            due_diligence_cost_per_sqm: data.due_diligence_cost_per_sqm || 0,
            renovation_cost_per_sqm: data.renovation_cost_per_sqm || 0,
            planning_cost_eur: planningCostEur,
            surveys_cost_eur: surveysCostEur,
            design_approvals_cost_eur: designApprovalsCostEur,
            due_diligence_cost_eur: dueDiligenceCostEur,
            renovation_cost_eur: renovationCostEur,
            total_construction_eur: totalConstruction,
          },
          financing: {
            bank_repayment_period: data.bank_repayment_period || 0,
            interest_rate: data.interest_rate || 0,
            loan_amount: data.loan_amount || 0,
            equity_amount: data.equity_amount || 0,
            total: totalFinancing,
          },
        },
      };

      await updateMutation.mutateAsync({
        projectId,
        data: {
          project_start_date: data.project_start_date || null,
          project_end_date: data.project_end_date || null,
          net_usable_area_sqm: netUsableArea || null,
          gross_area_sqm: data.gross_area_sqm || null,
          purchase_price_eur: data.purchase_price_eur || null,
          acquisition_cost_eur: totalRelatedCosts || null,
          financial_model_data: financialModelData,
        },
      });

      onSave?.();
    } catch (error) {
      console.error('Error saving assumptions:', error);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Project Assumptions</CardTitle>
        <CardDescription>Enter basic project financial assumptions</CardDescription>
      </CardHeader>
      <CardContent>
        <FormProvider {...{ register, handleSubmit, watch, setValue, getValues, formState: { errors, isDirty } }}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Tabs defaultValue="basics" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basics">Basics</TabsTrigger>
              <TabsTrigger value="cost-budget">Cost Budget Breakdown</TabsTrigger>
              <TabsTrigger value="construction">Construction</TabsTrigger>
              <TabsTrigger value="financing">Financing</TabsTrigger>
            </TabsList>

            {/* Section A: Project Basics */}
            <TabsContent value="basics" className="space-y-6 mt-6">
              {/* Timeline Section with Visualization */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Timeline</h3>
                <TimelineVisualization
                  dates={{
                    project_start_date: watchedValues.project_start_date || '',
                    construction_start_date: watchedValues.construction_start_date || '',
                    commissioning_date: watchedValues.commissioning_date || '',
                    rental_start_date: watchedValues.rental_start_date || '',
                    rental_stop_date: watchedValues.rental_stop_date || '',
                    sales_start_date: watchedValues.sales_start_date || '',
                    sales_end_date: watchedValues.sales_end_date || '',
                    project_end_date: watchedValues.project_end_date || '',
                  }}
                  onDateChange={(field, value) => {
                    // Set the value and trigger validation
                    setValue(field as keyof FormData, value, { 
                      shouldDirty: true, 
                      shouldValidate: true 
                    });
                    
                    // If rental_start_date or sales_start_date changes, re-validate their end dates
                    if (field === 'rental_start_date' && watchedValues.rental_stop_date) {
                      setValue('rental_stop_date', watchedValues.rental_stop_date, { 
                        shouldValidate: true 
                      });
                    }
                    if (field === 'sales_start_date' && watchedValues.sales_end_date) {
                      setValue('sales_end_date', watchedValues.sales_end_date, { 
                        shouldValidate: true 
                      });
                    }
                  }}
                  errors={{
                    project_start_date: errors.project_start_date,
                    project_end_date: errors.project_end_date,
                    rental_stop_date: errors.rental_stop_date,
                    sales_end_date: errors.sales_end_date,
                  }}
                />
              </div>

              {/* General Construction Information */}
              <div className="border-t pt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">General Construction Information</h3>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="columns-per-row" className="text-sm text-muted-foreground">
                        Columns:
                      </Label>
                      <Select
                        value={columnsPerRow.toString()}
                        onValueChange={(value) => setColumnsPerRow(parseInt(value))}
                      >
                        <SelectTrigger id="columns-per-row" className="w-20 h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1</SelectItem>
                          <SelectItem value="2">2</SelectItem>
                          <SelectItem value="3">3</SelectItem>
                          <SelectItem value="4">4</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Dialog open={isFieldManagerOpen} onOpenChange={setIsFieldManagerOpen}>
                      <DialogTrigger asChild>
                        <Button type="button" variant="outline" size="sm">
                          <Settings2 className="h-4 w-4 mr-2" />
                          Manage Fields
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Manage Form Fields</DialogTitle>
                          <DialogDescription>
                            Drag fields from the library to add them, or drag within the form to reorder. Click X to remove.
                          </DialogDescription>
                        </DialogHeader>
                        <DraggableFieldManager
                          visibleFields={visibleFields}
                          onFieldsChange={setVisibleFields}
                          onFieldRemove={(fieldId) => {
                            setVisibleFields(prev => prev.filter(id => id !== fieldId));
                          }}
                          calculatedFields={calculatedFields}
                          onCalculatedFieldsChange={setCalculatedFields}
                          onCalculatedFieldRemove={(fieldId) => {
                            setCalculatedFields(prev => prev.filter(f => f.id !== fieldId));
                          }}
                        />
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="project_type">Project Type</Label>
                  <Select
                    value={watchedValues.project_type}
                    onValueChange={(value) => setValue('project_type', value)}
                  >
                    <SelectTrigger id="project_type">
                      <SelectValue placeholder="Select project type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="renovation_or_minor_changes">Renovation or minor changes</SelectItem>
                      <SelectItem value="new_construction">New construction</SelectItem>
                      <SelectItem value="major_renovation">Major renovation</SelectItem>
                      <SelectItem value="conversion">Conversion</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className={`grid gap-4`} style={{ gridTemplateColumns: `repeat(${columnsPerRow}, minmax(0, 1fr))` }}>
                  {visibleFields.map((fieldId) => {
                    // Check if it's a regular field
                    const fieldDef = AVAILABLE_FIELDS.find(f => f.id === fieldId);
                    if (fieldDef) {
                      return (
                        <div key={fieldId} className="space-y-2">
                          <Label htmlFor={fieldId}>{fieldDef.label}</Label>
                          <Input
                            id={fieldId}
                            type={fieldDef.type}
                            step={fieldDef.step}
                            min="0"
                            {...register(fieldDef.name as keyof FormData, { 
                              valueAsNumber: fieldDef.type === 'number',
                              min: { value: 0, message: 'Must be >= 0' }
                            })}
                          />
                        </div>
                      );
                    }
                    
                    // Check if it's a calculated field
                    const calcField = calculatedFields.find(f => f.id === fieldId);
                    if (calcField) {
                      const field1Value = watchedValues[calcField.field1 as keyof FormData] as number || 0;
                      const field2Value = watchedValues[calcField.field2 as keyof FormData] as number || 0;
                      
                      let calculatedValue = 0;
                      switch (calcField.operation) {
                        case '+':
                          calculatedValue = field1Value + field2Value;
                          break;
                        case '-':
                          calculatedValue = field1Value - field2Value;
                          break;
                        case '*':
                          calculatedValue = field1Value * field2Value;
                          break;
                        case '/':
                          calculatedValue = field2Value !== 0 ? field1Value / field2Value : 0;
                          break;
                        case '%':
                          // Percentage: field1 as a percentage of field2 (field1 / field2 * 100)
                          calculatedValue = field2Value !== 0 ? (field1Value / field2Value) * 100 : 0;
                          break;
                      }

                      const field1Label = AVAILABLE_FIELDS.find(f => f.id === calcField.field1)?.label || calcField.field1;
                      const field2Label = AVAILABLE_FIELDS.find(f => f.id === calcField.field2)?.label || calcField.field2;

                      // Format operation display
                      const operationDisplay = calcField.operation === '%' ? '%' : calcField.operation;
                      const operationDescription = calcField.operation === '%' 
                        ? `${field1Label} as % of ${field2Label}`
                        : `${field1Label} ${operationDisplay} ${field2Label}`;

                      return (
                        <div key={calcField.id} className="space-y-2">
                          <Label htmlFor={calcField.id}>{calcField.label}</Label>
                          <Input
                            id={calcField.id}
                            type="number"
                            readOnly
                            value={calculatedValue.toFixed(2)}
                            className="bg-muted cursor-not-allowed"
                          />
                          <p className="text-xs text-muted-foreground">
                            Calculated: {operationDescription}
                            {calcField.operation === '%' && ` = ${calculatedValue.toFixed(2)}%`}
                          </p>
                        </div>
                      );
                    }
                    
                    return null;
                  })}

                  {/* Always show Net Usable Area (calculated, read-only) */}
                  <div className="space-y-2">
                    <Label htmlFor="net_usable_area_sqm">Net Usable Area (sqm)</Label>
                    <Input
                      id="net_usable_area_sqm"
                      type="number"
                      step="0.01"
                      min="0"
                      readOnly
                      value={netUsableArea.toFixed(2)}
                      className="bg-muted cursor-not-allowed"
                    />
                    <p className="text-xs text-muted-foreground">
                      Calculated: Total Living Area + Total Commercial Area
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Section B: Cost Budget Breakdown */}
            <TabsContent value="cost-budget" className="space-y-4 mt-6">
              <CostBudgetBreakdown 
                netUsableArea={netUsableArea}
                formatCurrency={formatCurrency}
                projectId={projectId}
                acquisitionVisibleFields={acquisitionVisibleFields}
                onAcquisitionFieldsChange={setAcquisitionVisibleFields}
                calculatedFields={acquisitionCalculatedFields}
                onCalculatedFieldsChange={setAcquisitionCalculatedFields}
                onCalculatedFieldRemove={(fieldId) => {
                  setAcquisitionCalculatedFields(prev => prev.filter(f => f.id !== fieldId));
                }}
              />
            </TabsContent>

            {/* Section B (Old): Acquisition Costs - Keep for reference but hidden */}
            <TabsContent value="acquisition" className="space-y-4 mt-6 hidden">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="purchase_price_eur">
                    Purchase Price (EUR) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="purchase_price_eur"
                    type="number"
                    step="0.01"
                    min="0"
                    {...register('purchase_price_eur', { 
                      required: 'Purchase price is required',
                      valueAsNumber: true,
                      min: { value: 0, message: 'Must be >= 0' }
                    })}
                    className={errors.purchase_price_eur ? 'border-destructive' : ''}
                  />
                  {errors.purchase_price_eur && (
                    <p className="text-sm text-destructive">{errors.purchase_price_eur.message}</p>
                  )}
                </div>

                <div className="border-t pt-4">
                  <h4 className="text-md font-semibold mb-4">Related Costs (% of Purchase Price)</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="notary_fees_percent">Notary Fees (%)</Label>
                      <Input
                        id="notary_fees_percent"
                        type="number"
                        step="0.1"
                        min="0"
                        {...register('notary_fees_percent', { 
                          valueAsNumber: true,
                          min: { value: 0, message: 'Must be >= 0' }
                        })}
                      />
                      <p className="text-xs text-muted-foreground">
                        EUR: {formatCurrency(notaryFeesEur)}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="land_register_percent">Land Register (%)</Label>
                      <Input
                        id="land_register_percent"
                        type="number"
                        step="0.1"
                        min="0"
                        {...register('land_register_percent', { 
                          valueAsNumber: true,
                          min: { value: 0, message: 'Must be >= 0' }
                        })}
                      />
                      <p className="text-xs text-muted-foreground">
                        EUR: {formatCurrency(landRegisterEur)}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="brokerage_fees_percent">Brokerage Fees (%)</Label>
                      <Input
                        id="brokerage_fees_percent"
                        type="number"
                        step="0.1"
                        min="0"
                        {...register('brokerage_fees_percent', { 
                          valueAsNumber: true,
                          min: { value: 0, message: 'Must be >= 0' }
                        })}
                      />
                      <p className="text-xs text-muted-foreground">
                        EUR: {formatCurrency(brokerageFeesEur)}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="taxes_percent">Taxes (%)</Label>
                      <Input
                        id="taxes_percent"
                        type="number"
                        step="0.1"
                        min="0"
                        {...register('taxes_percent', { 
                          valueAsNumber: true,
                          min: { value: 0, message: 'Must be >= 0' }
                        })}
                      />
                      <p className="text-xs text-muted-foreground">
                        EUR: {formatCurrency(taxesEur)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-muted rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Purchase Price:</span>
                    <span className="text-lg font-semibold">{formatCurrency(purchasePrice)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Related Costs:</span>
                    <span className="text-lg font-semibold">{formatCurrency(totalRelatedCosts)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="text-sm font-medium">Total Acquisition Cost:</span>
                    <span className="text-lg font-semibold">{formatCurrency(totalAcquisition)}</span>
                  </div>
                  {purchasePrice && netUsableArea > 0 && (
                    <>
                      <div className="flex justify-between pt-2">
                        <span className="text-sm text-muted-foreground">Purchase Price per sqm:</span>
                        <span className="text-lg font-semibold">{formatCurrency(pricePerSqm)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Acquisition Cost per sqm:</span>
                        <span className="text-lg font-semibold">{formatCurrency(acquisitionCostPerSqm)}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </TabsContent>

            {/* Section C: Construction Costs */}
            <TabsContent value="construction" className="space-y-4 mt-6">
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  All costs are entered per sqm (EUR per sqm) and will be calculated based on Net Usable Area.
                </p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="planning_cost_per_sqm">Planning (EUR per sqm)</Label>
                    <Input
                      id="planning_cost_per_sqm"
                      type="number"
                      step="0.01"
                      min="0"
                      {...register('planning_cost_per_sqm', { 
                        valueAsNumber: true,
                        min: { value: 0, message: 'Must be >= 0' }
                      })}
                    />
                    <p className="text-xs text-muted-foreground">
                      Total: {formatCurrency(planningCostEur)}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="surveys_cost_per_sqm">Surveys (EUR per sqm)</Label>
                    <Input
                      id="surveys_cost_per_sqm"
                      type="number"
                      step="0.01"
                      min="0"
                      {...register('surveys_cost_per_sqm', { 
                        valueAsNumber: true,
                        min: { value: 0, message: 'Must be >= 0' }
                      })}
                    />
                    <p className="text-xs text-muted-foreground">
                      Total: {formatCurrency(surveysCostEur)}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="design_approvals_cost_per_sqm">Design, Approvals (EUR per sqm)</Label>
                    <Input
                      id="design_approvals_cost_per_sqm"
                      type="number"
                      step="0.01"
                      min="0"
                      {...register('design_approvals_cost_per_sqm', { 
                        valueAsNumber: true,
                        min: { value: 0, message: 'Must be >= 0' }
                      })}
                    />
                    <p className="text-xs text-muted-foreground">
                      Total: {formatCurrency(designApprovalsCostEur)}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="due_diligence_cost_per_sqm">Due Diligence and Other Costs (EUR per sqm)</Label>
                    <Input
                      id="due_diligence_cost_per_sqm"
                      type="number"
                      step="0.01"
                      min="0"
                      {...register('due_diligence_cost_per_sqm', { 
                        valueAsNumber: true,
                        min: { value: 0, message: 'Must be >= 0' }
                      })}
                    />
                    <p className="text-xs text-muted-foreground">
                      Total: {formatCurrency(dueDiligenceCostEur)}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="renovation_cost_per_sqm">Renovation or Minor Changes (EUR per sqm)</Label>
                    <Input
                      id="renovation_cost_per_sqm"
                      type="number"
                      step="0.01"
                      min="0"
                      {...register('renovation_cost_per_sqm', { 
                        valueAsNumber: true,
                        min: { value: 0, message: 'Must be >= 0' }
                      })}
                    />
                    <p className="text-xs text-muted-foreground">
                      Total: {formatCurrency(renovationCostEur)}
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-muted rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Net Usable Area:</span>
                    <span className="text-sm font-medium">{netUsableArea.toLocaleString('de-DE', { maximumFractionDigits: 2 })} sqm</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="text-sm font-medium">Total Construction Cost:</span>
                    <span className="text-lg font-semibold">{formatCurrency(totalConstruction)}</span>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Section D: Financing */}
            <TabsContent value="financing" className="space-y-4 mt-6">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="bank_repayment_period">Bank Repayment Period (years)</Label>
                    <Input
                      id="bank_repayment_period"
                      type="number"
                      step="0.1"
                      min="0"
                      {...register('bank_repayment_period', { 
                        valueAsNumber: true,
                        min: { value: 0, message: 'Must be >= 0' }
                      })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="interest_rate">Interest Rate (%)</Label>
                    <Input
                      id="interest_rate"
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      {...register('interest_rate', { 
                        valueAsNumber: true,
                        min: { value: 0, message: 'Must be >= 0' },
                        max: { value: 100, message: 'Must be <= 100' }
                      })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="loan_amount">Loan Amount (EUR)</Label>
                    <Input
                      id="loan_amount"
                      type="number"
                      step="0.01"
                      min="0"
                      {...register('loan_amount', { 
                        valueAsNumber: true,
                        min: { value: 0, message: 'Must be >= 0' }
                      })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="equity_amount">Equity Amount (EUR)</Label>
                    <Input
                      id="equity_amount"
                      type="number"
                      step="0.01"
                      min="0"
                      {...register('equity_amount', { 
                        valueAsNumber: true,
                        min: { value: 0, message: 'Must be >= 0' }
                      })}
                    />
                  </div>
                </div>

                <div className="p-4 bg-muted rounded-lg">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Total Financing:</span>
                    <span className="text-lg font-semibold">{formatCurrency(totalFinancing)}</span>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Form Actions */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button
              type="submit"
              disabled={updateMutation.isPending || !isDirty}
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Assumptions
                </>
              )}
            </Button>
          </div>
          </form>
        </FormProvider>
      </CardContent>
    </Card>
  );
}
