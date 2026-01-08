import { useState, useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useFinancialModel, useUpdateFinancialModel } from '@/hooks/useFinancialModel';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GripVertical, X, Plus, Calculator, Pencil, Settings2, FileSpreadsheet, FileText, Upload, Loader2, Trash2 } from 'lucide-react';
import { gridImport } from '@/lib/api';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { GridEditor } from './GridEditor';
import { UniversalGridImport } from './UniversalGridImport';

export interface CostBudgetField {
  id: string;
  label: string;
  name: string;
  type: 'number';
  step?: number;
}

export interface CalculatedField {
  id: string;
  label: string;
  field1: string;
  field2: string;
  operation: '+' | '-' | '*' | '/' | '%';
}

// Define available fields for each sub-tab
const ACQUISITION_FIELDS: CostBudgetField[] = [
  { id: 'legal_fees', label: 'Legal Fees', name: 'legal_fees_cost_eur', type: 'number', step: 0.01 },
  { id: 'due_diligence', label: 'Due Diligence', name: 'due_diligence_cost_eur', type: 'number', step: 0.01 },
  { id: 'environmental_assessment', label: 'Environmental Assessment', name: 'environmental_assessment_cost_eur', type: 'number', step: 0.01 },
  { id: 'survey_costs', label: 'Survey Costs', name: 'survey_costs_eur', type: 'number', step: 0.01 },
  { id: 'valuation', label: 'Valuation', name: 'valuation_cost_eur', type: 'number', step: 0.01 },
  { id: 'consulting', label: 'Consulting', name: 'consulting_cost_eur', type: 'number', step: 0.01 },
  { id: 'other_acquisition', label: 'Other Acquisition Costs', name: 'other_acquisition_cost_eur', type: 'number', step: 0.01 },
];

const PLANNING_FIELDS: CostBudgetField[] = [
  { id: 'architectural_design', label: 'Architectural Design', name: 'architectural_design_cost_eur', type: 'number', step: 0.01 },
  { id: 'structural_engineering', label: 'Structural Engineering', name: 'structural_engineering_cost_eur', type: 'number', step: 0.01 },
  { id: 'mechanical_engineering', label: 'Mechanical Engineering', name: 'mechanical_engineering_cost_eur', type: 'number', step: 0.01 },
  { id: 'electrical_engineering', label: 'Electrical Engineering', name: 'electrical_engineering_cost_eur', type: 'number', step: 0.01 },
  { id: 'landscape_design', label: 'Landscape Design', name: 'landscape_design_cost_eur', type: 'number', step: 0.01 },
  { id: 'permits_licenses', label: 'Permits & Licenses', name: 'permits_licenses_cost_eur', type: 'number', step: 0.01 },
  { id: 'other_planning', label: 'Other Planning Costs', name: 'other_planning_cost_eur', type: 'number', step: 0.01 },
];

const PROJECT_EXPEND_FIELDS: CostBudgetField[] = [
  { id: 'site_preparation', label: 'Site Preparation', name: 'site_preparation_cost_eur', type: 'number', step: 0.01 },
  { id: 'foundation', label: 'Foundation', name: 'foundation_cost_eur', type: 'number', step: 0.01 },
  { id: 'framing', label: 'Framing', name: 'framing_cost_eur', type: 'number', step: 0.01 },
  { id: 'roofing', label: 'Roofing', name: 'roofing_cost_eur', type: 'number', step: 0.01 },
  { id: 'exterior_walls', label: 'Exterior Walls', name: 'exterior_walls_cost_eur', type: 'number', step: 0.01 },
  { id: 'interior_finishes', label: 'Interior Finishes', name: 'interior_finishes_cost_eur', type: 'number', step: 0.01 },
  { id: 'plumbing', label: 'Plumbing', name: 'plumbing_cost_eur', type: 'number', step: 0.01 },
  { id: 'hvac', label: 'HVAC', name: 'hvac_cost_eur', type: 'number', step: 0.01 },
  { id: 'electrical_installation', label: 'Electrical Installation', name: 'electrical_installation_cost_eur', type: 'number', step: 0.01 },
  { id: 'other_project_expend', label: 'Other Project Expend Costs', name: 'other_project_expend_cost_eur', type: 'number', step: 0.01 },
];

const PROJECT_MANAGEMENT_FIELDS: CostBudgetField[] = [
  { id: 'project_manager', label: 'Project Manager', name: 'project_manager_cost_eur', type: 'number', step: 0.01 },
  { id: 'site_supervisor', label: 'Site Supervisor', name: 'site_supervisor_cost_eur', type: 'number', step: 0.01 },
  { id: 'quality_control', label: 'Quality Control', name: 'quality_control_cost_eur', type: 'number', step: 0.01 },
  { id: 'safety_management', label: 'Safety Management', name: 'safety_management_cost_eur', type: 'number', step: 0.01 },
  { id: 'insurance', label: 'Insurance', name: 'insurance_cost_eur', type: 'number', step: 0.01 },
  { id: 'utilities', label: 'Utilities', name: 'utilities_cost_eur', type: 'number', step: 0.01 },
  { id: 'other_project_management', label: 'Other Project Management Costs', name: 'other_project_management_cost_eur', type: 'number', step: 0.01 },
];

// Map tab names to their field arrays
const TAB_FIELDS: Record<string, CostBudgetField[]> = {
  acquisition: ACQUISITION_FIELDS,
  planning: PLANNING_FIELDS,
  'project-expend': PROJECT_EXPEND_FIELDS,
  'project-management': PROJECT_MANAGEMENT_FIELDS,
};

interface TabState {
  visibleFields: string[];
  calculatedFields: CalculatedField[];
}

interface CostBudgetBreakdownProps {
  netUsableArea: number;
  formatCurrency: (value: number) => string;
  // Acquisition tab props (for backward compatibility)
  acquisitionVisibleFields?: string[];
  onAcquisitionFieldsChange?: (fields: string[]) => void;
  calculatedFields?: CalculatedField[];
  onCalculatedFieldsChange?: (fields: CalculatedField[]) => void;
  onCalculatedFieldRemove?: (fieldId: string) => void;
  // All tabs state
  tabsState?: Record<string, TabState>;
  onTabsStateChange?: (tabName: string, state: TabState) => void;
}

export function CostBudgetBreakdown({ 
  netUsableArea, 
  formatCurrency,
  projectId,
  acquisitionVisibleFields: externalAcquisitionFields,
  onAcquisitionFieldsChange,
  calculatedFields: externalCalculatedFields = [],
  onCalculatedFieldsChange,
  onCalculatedFieldRemove,
  tabsState: externalTabsState,
  onTabsStateChange
}: CostBudgetBreakdownProps) {
  const { register, watch, setValue } = useFormContext();
  
  // Initialize default state for each tab
  const defaultTabsState: Record<string, TabState> = {
    acquisition: {
      visibleFields: externalAcquisitionFields || [],
      calculatedFields: externalCalculatedFields || []
    },
    planning: {
      visibleFields: [],
      calculatedFields: []
    },
    'project-expend': {
      visibleFields: [],
      calculatedFields: []
    },
    'project-management': {
      visibleFields: [],
      calculatedFields: []
    }
  };
  
  const [internalTabsState, setInternalTabsState] = useState<Record<string, TabState>>(defaultTabsState);
  const [isFieldManagerOpen, setIsFieldManagerOpen] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<string>('acquisition');
  const [draggedField, setDraggedField] = useState<string | null>(null);
  const [draggedOverIndex, setDraggedOverIndex] = useState<number | null>(null);
  const [isDraggingOverDropZone, setIsDraggingOverDropZone] = useState(false);
  const [isCreateTabDialogOpen, setIsCreateTabDialogOpen] = useState(false);
  const [newTabType, setNewTabType] = useState<'form' | 'grid' | ''>('');
  const [newTabName, setNewTabName] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [customTabs, setCustomTabs] = useState<Array<{ id: string; name: string; type: 'form' | 'grid'; tableName?: string }>>([]);
  
  // Load and save custom tabs from financial model data
  const { data: financialModel } = useFinancialModel(projectId || '');
  const updateFinancialModel = useUpdateFinancialModel();
  
  // Load custom tabs from financial model data on mount
  useEffect(() => {
    if (financialModel?.financial_model_data?.customTabs) {
      setCustomTabs(financialModel.financial_model_data.customTabs);
    }
  }, [financialModel]);
  
  // Save custom tabs to financial model data
  const saveCustomTabs = async (tabs: Array<{ id: string; name: string; type: 'form' | 'grid'; tableName?: string }>) => {
    if (!projectId) return;
    
    try {
      const currentData = financialModel?.financial_model_data || {};
      await updateFinancialModel.mutateAsync({
        projectId,
        data: {
          financial_model_data: {
            ...currentData,
            customTabs: tabs
          }
        }
      });
      // Don't show toast - it's called automatically by the mutation
    } catch (error) {
      console.error('Failed to save custom tabs:', error);
      // Only show error toast, success is handled by mutation
    }
  };
  
  // Use external state if provided, otherwise use internal state
  const tabsState = externalTabsState || internalTabsState;
  
  // Helper functions to get/set state for a specific tab
  const getTabState = (tabName: string): TabState => {
    return tabsState[tabName] || { visibleFields: [], calculatedFields: [] };
  };
  
  const setTabVisibleFields = (tabName: string, fields: string[]) => {
    const newState = {
      ...tabsState,
      [tabName]: {
        ...getTabState(tabName),
        visibleFields: fields
      }
    };
    if (onTabsStateChange) {
      onTabsStateChange(tabName, newState[tabName]);
    } else {
      setInternalTabsState(newState);
    }
  };
  
  const setTabCalculatedFields = (tabName: string, fields: CalculatedField[]) => {
    const newState = {
      ...tabsState,
      [tabName]: {
        ...getTabState(tabName),
        calculatedFields: fields
      }
    };
    if (onTabsStateChange) {
      onTabsStateChange(tabName, newState[tabName]);
    } else {
      setInternalTabsState(newState);
    }
  };
  
  const removeTabCalculatedField = (tabName: string, fieldId: string) => {
    const tabState = getTabState(tabName);
    setTabCalculatedFields(tabName, tabState.calculatedFields.filter(f => f.id !== fieldId));
  };
  
  // Backward compatibility: use acquisition tab state if external props provided
  const currentTabState = getTabState(activeSubTab);
  const visibleFields = activeSubTab === 'acquisition' && externalAcquisitionFields 
    ? externalAcquisitionFields 
    : currentTabState.visibleFields;
  const calculatedFields = activeSubTab === 'acquisition' && externalCalculatedFields.length > 0
    ? externalCalculatedFields
    : currentTabState.calculatedFields;

  const watchedValues = watch();
  
  // Get current tab's field definitions
  const currentTabFields = TAB_FIELDS[activeSubTab] || [];
  
  // Calculate totals for current tab - sum all visible fields
  const calculateTabTotal = (tabName: string): number => {
    const tabState = getTabState(tabName);
    const fields = TAB_FIELDS[tabName] || [];
    return tabState.visibleFields.reduce((sum, fieldId) => {
      const field = fields.find(f => f.id === fieldId);
      if (field) {
        const value = watchedValues[field.name as keyof typeof watchedValues] as number || 0;
        return sum + value;
      }
      // Check if it's a calculated field
      const calcField = tabState.calculatedFields.find(f => f.id === fieldId);
      if (calcField) {
        const field1Value = watchedValues[fields.find(f => f.id === calcField.field1)?.name as keyof typeof watchedValues] as number || 0;
        const field2Value = watchedValues[fields.find(f => f.id === calcField.field2)?.name as keyof typeof watchedValues] as number || 0;
        
        let calculatedValue = 0;
        switch (calcField.operation) {
          case '+': calculatedValue = field1Value + field2Value; break;
          case '-': calculatedValue = field1Value - field2Value; break;
          case '*': calculatedValue = field1Value * field2Value; break;
          case '/': calculatedValue = field2Value !== 0 ? field1Value / field2Value : 0; break;
          case '%': calculatedValue = field2Value !== 0 ? (field1Value / field2Value) * 100 : 0; break;
        }
        return sum + calculatedValue;
      }
      return sum;
    }, 0);
  };

  const handleDragStart = (e: React.DragEvent, fieldId: string) => {
    setDraggedField(fieldId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', fieldId);
  };

  const handleDragOver = (e: React.DragEvent, index?: number) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    if (index !== undefined) {
      setDraggedOverIndex(index);
      setIsDraggingOverDropZone(false);
    } else {
      setIsDraggingOverDropZone(true);
    }
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only clear if we're actually leaving the drop zone (not entering a child)
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      setDraggedOverIndex(null);
      setIsDraggingOverDropZone(false);
    }
  };

  const handleDrop = (e: React.DragEvent, targetIndex?: number) => {
    e.preventDefault();
    e.stopPropagation();
    const fieldId = e.dataTransfer.getData('text/plain');
    
    if (!fieldId) return;

    const tabFields = TAB_FIELDS[activeSubTab] || [];
    const tabState = getTabState(activeSubTab);
    
    // For acquisition tab, use external props if available
    let currentVisibleFields: string[];
    if (activeSubTab === 'acquisition' && externalAcquisitionFields) {
      currentVisibleFields = externalAcquisitionFields;
    } else {
      currentVisibleFields = tabState.visibleFields;
    }

    const availableFields = tabFields.filter(
      field => !currentVisibleFields.includes(field.id)
    );
    
    // For acquisition tab, use external calculated fields if available
    let currentCalculatedFields: CalculatedField[];
    if (activeSubTab === 'acquisition' && externalCalculatedFields.length > 0) {
      currentCalculatedFields = externalCalculatedFields;
    } else {
      currentCalculatedFields = tabState.calculatedFields;
    }
    
    const availableCalculatedFields = currentCalculatedFields.filter(
      calcField => !currentVisibleFields.includes(calcField.id)
    );

    // If dropping from available fields (regular or calculated) to form
    if (availableFields.some(f => f.id === fieldId) || availableCalculatedFields.some(f => f.id === fieldId)) {
      let newFields: string[];
      if (targetIndex !== undefined) {
        // Insert at specific position
        newFields = [...currentVisibleFields];
        newFields.splice(targetIndex, 0, fieldId);
      } else {
        // Append to end
        newFields = [...currentVisibleFields, fieldId];
      }
      
      // Update state based on tab type
      if (activeSubTab === 'acquisition' && onAcquisitionFieldsChange) {
        onAcquisitionFieldsChange(newFields);
      } else {
        setTabVisibleFields(activeSubTab, newFields);
      }
    } 
    // If reordering within visible fields
    else if (currentVisibleFields.includes(fieldId)) {
      const sourceIndex = currentVisibleFields.indexOf(fieldId);
      if (targetIndex !== undefined && sourceIndex !== targetIndex) {
        const newFields = [...currentVisibleFields];
        newFields.splice(sourceIndex, 1);
        newFields.splice(targetIndex, 0, fieldId);
        
        // Update state based on tab type
        if (activeSubTab === 'acquisition' && onAcquisitionFieldsChange) {
          onAcquisitionFieldsChange(newFields);
        } else {
          setTabVisibleFields(activeSubTab, newFields);
        }
      }
    }

    setDraggedField(null);
    setDraggedOverIndex(null);
    setIsDraggingOverDropZone(false);
  };

  const handleDropOnForm = (e: React.DragEvent, tabName?: string) => {
    // Use provided tabName or fall back to activeSubTab
    const targetTab = tabName || activeSubTab;
    
    e.preventDefault();
    e.stopPropagation();
    const fieldId = e.dataTransfer.getData('text/plain');
    
    if (!fieldId) return;

    const tabFields = TAB_FIELDS[targetTab] || [];
    const tabState = getTabState(targetTab);
    
    // For acquisition tab, use external props if available
    let currentVisibleFields: string[];
    if (targetTab === 'acquisition' && externalAcquisitionFields) {
      currentVisibleFields = externalAcquisitionFields;
    } else {
      currentVisibleFields = tabState.visibleFields;
    }

    const availableFields = tabFields.filter(
      field => !currentVisibleFields.includes(field.id)
    );
    
    // For acquisition tab, use external calculated fields if available
    let currentCalculatedFields: CalculatedField[];
    if (targetTab === 'acquisition' && externalCalculatedFields.length > 0) {
      currentCalculatedFields = externalCalculatedFields;
    } else {
      currentCalculatedFields = tabState.calculatedFields;
    }
    
    const availableCalculatedFields = currentCalculatedFields.filter(
      calcField => !currentVisibleFields.includes(calcField.id)
    );

    // If dropping from available fields (regular or calculated) to form
    if (availableFields.some(f => f.id === fieldId) || availableCalculatedFields.some(f => f.id === fieldId)) {
      const newFields = [...currentVisibleFields, fieldId];
      
      // Update state based on tab type
      if (targetTab === 'acquisition' && onAcquisitionFieldsChange) {
        onAcquisitionFieldsChange(newFields);
      } else {
        setTabVisibleFields(targetTab, newFields);
      }
    }

    setDraggedField(null);
    setDraggedOverIndex(null);
    setIsDraggingOverDropZone(false);
  };

  const handleRemoveField = (fieldId: string) => {
    // For acquisition tab, use external props if available
    if (activeSubTab === 'acquisition' && externalAcquisitionFields && onAcquisitionFieldsChange) {
      onAcquisitionFieldsChange(externalAcquisitionFields.filter(id => id !== fieldId));
    } else {
      const tabState = getTabState(activeSubTab);
      setTabVisibleFields(activeSubTab, tabState.visibleFields.filter(id => id !== fieldId));
    }
  };


  const renderTab = (tabName: string) => {
    const tabFields = TAB_FIELDS[tabName] || [];
    const tabState = getTabState(tabName);
    
    // For acquisition tab, use external props if available, otherwise use internal state
    const tabVisibleFields = tabName === 'acquisition' && externalAcquisitionFields 
      ? externalAcquisitionFields 
      : tabState.visibleFields;
    const tabCalculatedFields = tabName === 'acquisition' && externalCalculatedFields.length > 0
      ? externalCalculatedFields
      : tabState.calculatedFields;
    
    const availableFields = tabFields.filter(
      field => !tabVisibleFields.includes(field.id)
    );
    const availableCalculatedFields = tabCalculatedFields.filter(
      calcField => !tabVisibleFields.includes(calcField.id)
    );
    
    // Helper to update visible fields for this tab
    const updateTabVisibleFields = (newFields: string[]) => {
      if (tabName === 'acquisition' && onAcquisitionFieldsChange) {
        onAcquisitionFieldsChange(newFields);
      } else {
        setTabVisibleFields(tabName, newFields);
      }
    };

    // Get visible field definitions (both regular and calculated)
    const visibleFieldDefinitions = tabVisibleFields.map(id => {
      // Check if it's a regular field
      const regularField = tabFields.find(f => f.id === id);
      if (regularField) return { type: 'regular' as const, id, field: regularField };
      
      // Check if it's a calculated field
      const calcField = tabCalculatedFields.find(f => f.id === id);
      if (calcField) return { type: 'calculated' as const, id, field: calcField };
      
      return null;
    }).filter((f): f is { type: 'regular' | 'calculated'; id: string; field: CostBudgetField | CalculatedField } => f !== null);
    
    const tabTotal = calculateTabTotal(tabName);

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            All costs are entered in EUR and will be calculated per sqm based on Net Usable Area.
          </p>
          <Dialog open={isFieldManagerOpen} onOpenChange={setIsFieldManagerOpen}>
            <DialogTrigger asChild>
              <Button type="button" variant="outline" size="sm">
                <Settings2 className="h-4 w-4 mr-2" />
                Manage Fields
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Manage {tabName === 'acquisition' ? 'Acquisition' : tabName === 'planning' ? 'Planning' : tabName === 'project-expend' ? 'Project Expend' : 'Project Management'} Fields</DialogTitle>
                <DialogDescription>
                  Drag fields from the library to add them, or drag within the form to reorder. Click X to remove.
                </DialogDescription>
              </DialogHeader>
              
              <Tabs defaultValue="fields" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="fields">Form Fields</TabsTrigger>
                  <TabsTrigger value="calculated">Calculated Fields</TabsTrigger>
                </TabsList>
                
                <TabsContent value="fields" className="space-y-4 mt-4">
                  {/* Available Fields Library */}
                  {availableFields.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm font-medium">Available Fields</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-2">
                          {availableFields.map((field) => (
                            <div
                              key={field.id}
                              draggable={true}
                              onDragStart={(e) => {
                                e.stopPropagation();
                                handleDragStart(e, field.id);
                              }}
                              onDragEnd={() => {
                                setDraggedField(null);
                                setIsDraggingOverDropZone(false);
                              }}
                              className={cn(
                                "flex items-center gap-2 px-3 py-2 bg-muted rounded-md cursor-move hover:bg-muted/80 transition-colors select-none",
                                draggedField === field.id && "opacity-50"
                              )}
                            >
                              <GripVertical className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm">{field.label}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Available Calculated Fields */}
                  {availableCalculatedFields.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm font-medium flex items-center gap-2">
                          <Calculator className="h-4 w-4" />
                          Calculated Fields
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-2">
                          {availableCalculatedFields.map((calcField) => {
                            const field1Label = tabFields.find(f => f.id === calcField.field1)?.label || calcField.field1;
                            const field2Label = tabFields.find(f => f.id === calcField.field2)?.label || calcField.field2;
                            return (
                              <div
                                key={calcField.id}
                                draggable={true}
                                onDragStart={(e) => {
                                  e.stopPropagation();
                                  handleDragStart(e, calcField.id);
                                }}
                                onDragEnd={() => {
                                  setDraggedField(null);
                                  setIsDraggingOverDropZone(false);
                                }}
                                className={cn(
                                  "flex items-center gap-2 px-3 py-2 bg-primary/10 rounded-md cursor-move hover:bg-primary/20 transition-colors border border-primary/20 select-none",
                                  draggedField === calcField.id && "opacity-50"
                                )}
                                title={`${calcField.label}: ${field1Label} ${calcField.operation} ${field2Label}`}
                              >
                                <Calculator className="h-3 w-3 text-primary" />
                                <GripVertical className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm font-medium">{calcField.label}</span>
                              </div>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  )}

              {/* Form Fields Area */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Form Fields</CardTitle>
                </CardHeader>
                <CardContent>
                  <div
                    onDragEnter={handleDragEnter}
                    onDragOver={(e) => handleDragOver(e)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDropOnForm(e, tabName)}
                    className={cn(
                      "min-h-[200px] p-4 border-2 border-dashed rounded-lg transition-colors",
                      (draggedField || isDraggingOverDropZone) && "border-primary bg-primary/5"
                    )}
                  >
                    {visibleFieldDefinitions.length === 0 ? (
                      <div className="text-center text-muted-foreground py-8">
                        <p className="text-sm">Drag fields here to add them to the form</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {visibleFieldDefinitions.map((item, index) => {
                          const fieldId = item.id;
                          const fieldLabel = item.type === 'regular' ? (item.field as CostBudgetField).label : (item.field as CalculatedField).label;
                          const isCalculated = item.type === 'calculated';
                          
                          return (
                            <div
                              key={fieldId}
                              draggable={true}
                              onDragStart={(e) => {
                                e.stopPropagation();
                                handleDragStart(e, fieldId);
                              }}
                              onDragEnd={() => {
                                setDraggedField(null);
                                setDraggedOverIndex(null);
                                setIsDraggingOverDropZone(false);
                              }}
                              onDragEnter={handleDragEnter}
                              onDragOver={(e) => handleDragOver(e, index)}
                              onDragLeave={handleDragLeave}
                              onDrop={(e) => handleDrop(e, index)}
                              className={cn(
                                "flex items-center gap-2 p-3 bg-background border rounded-md cursor-move hover:bg-muted/50 transition-colors select-none",
                                draggedOverIndex === index && "border-primary border-2",
                                draggedField === fieldId && "opacity-50",
                                isCalculated && "border-primary/30 bg-primary/5"
                              )}
                            >
                              {isCalculated && <Calculator className="h-4 w-4 text-primary" />}
                              <GripVertical className="h-4 w-4 text-muted-foreground" />
                              <span className="flex-1 text-sm font-medium">{fieldLabel}</span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => handleRemoveField(fieldId)}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
                </TabsContent>

                <TabsContent value="calculated" className="mt-4">
                  <CalculatedFieldsTab
                    calculatedFields={tabCalculatedFields}
                    onCalculatedFieldsChange={(fields) => {
                      if (tabName === 'acquisition' && onCalculatedFieldsChange) {
                        onCalculatedFieldsChange(fields);
                      } else {
                        setTabCalculatedFields(tabName, fields);
                      }
                    }}
                    onCalculatedFieldRemove={(fieldId) => {
                      if (tabName === 'acquisition' && onCalculatedFieldRemove) {
                        onCalculatedFieldRemove(fieldId);
                      } else {
                        removeTabCalculatedField(tabName, fieldId);
                      }
                    }}
                    availableFields={tabFields.concat(
                      visibleFieldDefinitions
                        .filter(f => f.type === 'regular')
                        .map(f => ({
                          id: f.id,
                          label: (f.field as CostBudgetField).label,
                          name: (f.field as CostBudgetField).name,
                          type: 'number' as const,
                          step: (f.field as CostBudgetField).step
                        }))
                    )}
                  />
                </TabsContent>
              </Tabs>
            </DialogContent>
          </Dialog>
        </div>

        {/* Render actual form fields */}
        <div className="grid grid-cols-2 gap-4">
          {tabVisibleFields.map((fieldId) => {
            // Check if it's a regular field
            const field = tabFields.find(f => f.id === fieldId);
            if (field) {
              const fieldValue = watchedValues[field.name as keyof typeof watchedValues] as number || 0;
              const costPerSqm = netUsableArea > 0 ? fieldValue / netUsableArea : 0;

              return (
                <Card key={field.id} className="group relative">
                  <CardContent className="pt-6">
                    <div className="space-y-2">
                      <Label htmlFor={field.id}>{field.label} (EUR)</Label>
                      <Input
                        id={field.id}
                        type={field.type}
                        step={field.step || 0.01}
                        min="0"
                        {...register(field.name as any, {
                          valueAsNumber: true,
                          min: { value: 0, message: 'Must be >= 0' }
                        })}
                      />
                      {netUsableArea > 0 && (
                        <p className="text-xs text-muted-foreground">
                          Per sqm: {formatCurrency(costPerSqm)}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            }
            
            // Check if it's a calculated field
            const calcField = tabCalculatedFields.find(f => f.id === fieldId);
            if (calcField) {
              const field1Value = watchedValues[tabFields.find(f => f.id === calcField.field1)?.name as keyof typeof watchedValues] as number || 0;
              const field2Value = watchedValues[tabFields.find(f => f.id === calcField.field2)?.name as keyof typeof watchedValues] as number || 0;
              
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

              const field1Label = tabFields.find(f => f.id === calcField.field1)?.label || calcField.field1;
              const field2Label = tabFields.find(f => f.id === calcField.field2)?.label || calcField.field2;
              const costPerSqm = netUsableArea > 0 ? calculatedValue / netUsableArea : 0;

              // Format operation display
              const operationDisplay = calcField.operation === '%' ? '%' : calcField.operation;
              const operationDescription = calcField.operation === '%' 
                ? `${field1Label} as % of ${field2Label}`
                : `${field1Label} ${operationDisplay} ${field2Label}`;

              return (
                <Card key={calcField.id} className="group relative border-primary/30 bg-primary/5">
                  <CardContent className="pt-6">
                    <div className="space-y-2">
                      <Label htmlFor={calcField.id} className="flex items-center gap-2">
                        <Calculator className="h-4 w-4 text-primary" />
                        {calcField.label} (EUR)
                      </Label>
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
                      {netUsableArea > 0 && (
                        <p className="text-xs text-muted-foreground">
                          Per sqm: {formatCurrency(costPerSqm)}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            }
            
            return null;
          })}
        </div>

        {/* Summary */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm font-medium">Total {tabName === 'acquisition' ? 'Acquisition' : tabName === 'planning' ? 'Planning' : tabName === 'project-expend' ? 'Project Expend' : 'Project Management'} Costs:</span>
                <span className="text-lg font-semibold">{formatCurrency(tabTotal)}</span>
              </div>
              {netUsableArea > 0 && (
                <div className="flex justify-between pt-2 border-t">
                  <span className="text-sm text-muted-foreground">Per sqm:</span>
                  <span className="text-lg font-semibold">{formatCurrency(tabTotal / netUsableArea)}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const handleCreateTab = async () => {
    if (!newTabName.trim() || !newTabType) return;
    
    const tabId = `custom-${Date.now()}`;
    const tabName = newTabName.trim();
    // For grid tabs, table name will be set by backend (grid_<sanitized_name>)
    // For now, store the tab name - actual table name will be set after import
    const tableName = newTabType === 'grid' ? undefined : undefined;
    
    const newTab = {
      id: tabId,
      name: tabName,
      type: newTabType as 'form' | 'grid',
      tableName
    };
    
    const updatedTabs = [...customTabs, newTab];
    setCustomTabs(updatedTabs);
    
    // Save to database
    await saveCustomTabs(updatedTabs);
    
    // Initialize state for the new tab
    if (newTabType === 'form') {
      setTabVisibleFields(tabId, []);
      setTabCalculatedFields(tabId, []);
    }
    
    // Reset form and close dialog
    setNewTabName('');
    setNewTabType('');
    setIsCreateTabDialogOpen(false);
    setActiveSubTab(tabId);
  };

  const handleDeleteTab = async (tabId: string, tab: { name: string; type: 'form' | 'grid'; tableName?: string }) => {
    if (!confirm(`Are you sure you want to delete the "${tab.name}" tab?${tab.type === 'grid' && tab.tableName ? ' This will also delete the associated database table and all its data.' : ''}`)) {
      return;
    }

    try {
      // If it's a grid tab with a table, delete the table from database
      if (tab.type === 'grid' && tab.tableName) {
        try {
          const { error } = await gridImport.deleteTable(tab.tableName);
          if (error) {
            console.error('Error deleting table:', error);
            toast.error(`Failed to delete table: ${error.message}`);
            // Continue with tab deletion even if table deletion fails
          } else {
            toast.success('Table deleted successfully');
          }
        } catch (error) {
          console.error('Error deleting table:', error);
          toast.error('Failed to delete table, but tab will be removed');
          // Continue with tab deletion even if table deletion fails
        }
      }
      
      // Remove tab from state
      const updatedTabs = customTabs.filter(t => t.id !== tabId);
      setCustomTabs(updatedTabs);
      
      // Save to database
      await saveCustomTabs(updatedTabs);
      
      // Clear tab state if it exists
      if (tab.type === 'form') {
        // Clear form tab state
        const newState = { ...tabsState };
        delete newState[tabId];
        if (onTabsStateChange) {
          // Notify parent of state change
          Object.keys(newState).forEach(key => {
            if (key !== 'acquisition' && key !== 'planning' && key !== 'project-expend' && key !== 'project-management') {
              onTabsStateChange(key, newState[key]);
            }
          });
        } else {
          setInternalTabsState(newState);
        }
      }
      
      // Switch to acquisition tab if deleted tab was active
      if (activeSubTab === tabId) {
        setActiveSubTab('acquisition');
      }
      
      toast.success('Tab deleted successfully');
    } catch (error) {
      console.error('Error deleting tab:', error);
      toast.error('Failed to delete tab');
    }
  };

  // Callback for when wizard import completes
  const handleGridImportComplete = async () => {
    if (!newTabName.trim()) {
      return;
    }

    setIsImporting(true);
    try {
      const tabName = newTabName.trim();
      // Sanitize tab name to match what backend created
      const sanitizedTabName = tabName.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
      const tableName = `grid_${sanitizedTabName}`;
      
      // Use projectId from props or form context
      const currentProjectId = projectId || watchedValues.project_id || undefined;
      
      // Create the new tab
      const tabId = sanitizedTabName;
      const newTab = {
        id: tabId,
        name: tabName,
        type: 'grid' as const,
        tableName
      };
      
      // Add to custom tabs and save
      const updatedTabs = [...customTabs, newTab];
      setCustomTabs(updatedTabs);
      await saveCustomTabs(updatedTabs);
      
      // Fetch grid data to get columns and row count
      const { data, error } = await gridImport.getGridData(tableName, currentProjectId);
      
      if (error) {
        toast.error(`Failed to load grid data: ${error.message}`);
        return;
      }

      if (data) {
        // Tab was already created and saved above, just update the active tab
        // Reset form and close dialog
        setNewTabName('');
        setNewTabType('');
        setIsCreateTabDialogOpen(false);
        setActiveSubTab(tabId);
        
        const rowCount = data.data?.length || 0;
        toast.success(`Successfully imported ${rowCount} rows`);
      }
    } catch (error) {
      console.error('Error loading grid data:', error);
      toast.error('Failed to load grid data');
    } finally {
      setIsImporting(false);
    }
  };

  const allTabs = [
    { id: 'acquisition', name: 'Acquisition', type: 'form' as const },
    { id: 'planning', name: 'Planning', type: 'form' as const },
    { id: 'project-expend', name: 'Project Expend', type: 'form' as const },
    { id: 'project-management', name: 'Project Management', type: 'form' as const },
    ...customTabs
  ];

  return (
    <div className="space-y-4">
      <Tabs value={activeSubTab} onValueChange={setActiveSubTab} className="w-full">
        <TabsList className="flex w-full overflow-x-auto">
          {allTabs.map((tab) => {
            const isCustomTab = customTabs.some(ct => ct.id === tab.id);
            return (
              <div key={tab.id} className="relative group">
                <TabsTrigger value={tab.id} className={cn("pr-8", isCustomTab && "group-hover:pr-8")}>
                  {tab.name}
                </TabsTrigger>
                {isCustomTab && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-destructive/10"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      const tabToDelete = customTabs.find(ct => ct.id === tab.id);
                      if (tabToDelete) {
                        handleDeleteTab(tab.id, tabToDelete);
                      }
                    }}
                  >
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </Button>
                )}
              </div>
            );
          })}
          <TabsTrigger 
            value="add-tab" 
            onClick={(e) => {
              e.preventDefault();
              setIsCreateTabDialogOpen(true);
            }}
            className="border-dashed"
          >
            <Plus className="h-4 w-4" />
          </TabsTrigger>
        </TabsList>

        <TabsContent value="acquisition" className="mt-4" forceMount style={{ display: activeSubTab === 'acquisition' ? 'block' : 'none' }}>
          {renderTab('acquisition')}
        </TabsContent>
        <TabsContent value="planning" className="mt-4" forceMount style={{ display: activeSubTab === 'planning' ? 'block' : 'none' }}>
          {renderTab('planning')}
        </TabsContent>
        <TabsContent value="project-expend" className="mt-4" forceMount style={{ display: activeSubTab === 'project-expend' ? 'block' : 'none' }}>
          {renderTab('project-expend')}
        </TabsContent>
        <TabsContent value="project-management" className="mt-4" forceMount style={{ display: activeSubTab === 'project-management' ? 'block' : 'none' }}>
          {renderTab('project-management')}
        </TabsContent>
        
        {/* Render custom tabs */}
        {customTabs.map((tab) => (
          <TabsContent key={tab.id} value={tab.id} className="mt-4" forceMount style={{ display: activeSubTab === tab.id ? 'block' : 'none' }}>
            {tab.type === 'form' ? (
              renderTab(tab.id)
            ) : (
              <GridEditor
                tableName={tab.tableName || ''}
                projectId={projectId}
                columns={tab.columns}
                initialData={tab.data}
              />
            )}
          </TabsContent>
        ))}
      </Tabs>

      {/* Create Tab Dialog */}
      <Dialog open={isCreateTabDialogOpen} onOpenChange={setIsCreateTabDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Tab</DialogTitle>
            <DialogDescription>
              Choose the type of tab you want to create and give it a name.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Tab Type</Label>
              <div className="grid grid-cols-2 gap-4">
                <Button
                  type="button"
                  variant={newTabType === 'form' ? 'default' : 'outline'}
                  className="h-20 flex flex-col gap-2"
                  onClick={() => setNewTabType('form')}
                >
                  <FileText className="h-6 w-6" />
                  <span>Form</span>
                </Button>
                <Button
                  type="button"
                  variant={newTabType === 'grid' ? 'default' : 'outline'}
                  className="h-20 flex flex-col gap-2"
                  onClick={() => setNewTabType('grid')}
                >
                  <FileSpreadsheet className="h-6 w-6" />
                  <span>Grid</span>
                </Button>
              </div>
            </div>

            {newTabType && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="tab-name">Tab Name</Label>
                  <Input
                    id="tab-name"
                    value={newTabName}
                    onChange={(e) => setNewTabName(e.target.value)}
                    placeholder="Enter tab name"
                  />
                </div>

                {newTabType === 'grid' && newTabName.trim() && (
                  <div className="space-y-2">
                    <Label>Grid Creation Method</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <UniversalGridImport
                        tabName={newTabName.trim()}
                        projectId={projectId || watchedValues.project_id || undefined}
                        onImportComplete={handleGridImportComplete}
                        variant="outline"
                        className="h-20 flex flex-col gap-2"
                      >
                        {isImporting ? (
                          <>
                            <Loader2 className="h-6 w-6 animate-spin" />
                            <span>Importing...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="h-6 w-6" />
                            <span>Import from Excel/CSV</span>
                          </>
                        )}
                      </UniversalGridImport>
                      <Button
                        type="button"
                        variant="outline"
                        className="h-20 flex flex-col gap-2"
                        onClick={handleCreateTab}
                      >
                        <Plus className="h-6 w-6" />
                        <span>Create Manually</span>
                      </Button>
                    </div>
                  </div>
                )}

                {newTabType === 'form' && (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      onClick={handleCreateTab}
                      disabled={!newTabName.trim()}
                      className="flex-1"
                    >
                      Create Tab
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsCreateTabDialogOpen(false);
                        setNewTabName('');
                        setNewTabType('');
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface CalculatedFieldsTabProps {
  calculatedFields: CalculatedField[];
  onCalculatedFieldsChange: (fields: CalculatedField[]) => void;
  onCalculatedFieldRemove: (fieldId: string) => void;
  availableFields: CostBudgetField[];
}

function CalculatedFieldsTab({
  calculatedFields,
  onCalculatedFieldsChange,
  onCalculatedFieldRemove,
  availableFields
}: CalculatedFieldsTabProps) {
  const [newField, setNewField] = useState<Partial<CalculatedField>>({
    label: '',
    field1: '',
    field2: '',
    operation: '+'
  });
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [draggedFieldId, setDraggedFieldId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<'field1' | 'field2' | null>(null);

  const handleDragStart = (e: React.DragEvent, fieldId: string) => {
    setDraggedFieldId(fieldId);
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('text/plain', fieldId);
  };

  const handleDragOver = (e: React.DragEvent, target: 'field1' | 'field2') => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setDropTarget(target);
  };

  const handleDragLeave = () => {
    setDropTarget(null);
  };

  const handleDrop = (e: React.DragEvent, target: 'field1' | 'field2') => {
    e.preventDefault();
    const fieldId = e.dataTransfer.getData('text/plain');
    if (fieldId) {
      setNewField(prev => ({ ...prev, [target]: fieldId }));
    }
    setDraggedFieldId(null);
    setDropTarget(null);
  };

  const handleAddOrUpdateCalculatedField = () => {
    if (!newField.label || !newField.field1 || !newField.field2 || !newField.operation) {
      return;
    }

    if (editingFieldId) {
      // Update existing field
      const updatedFields = calculatedFields.map(field =>
        field.id === editingFieldId
          ? {
              ...field,
              label: newField.label!,
              field1: newField.field1!,
              field2: newField.field2!,
              operation: newField.operation!
            }
          : field
      );
      onCalculatedFieldsChange(updatedFields);
    } else {
      // Create new field
      const newCalculatedField: CalculatedField = {
        id: `calc_${Date.now()}`,
        label: newField.label,
        field1: newField.field1,
        field2: newField.field2,
        operation: newField.operation
      };
      onCalculatedFieldsChange([...calculatedFields, newCalculatedField]);
    }

    // Reset form
    setNewField({
      label: '',
      field1: '',
      field2: '',
      operation: '+'
    });
    setEditingFieldId(null);
  };

  const handleStartEdit = (calcField: CalculatedField) => {
    setEditingFieldId(calcField.id);
    setNewField({
      label: calcField.label,
      field1: calcField.field1,
      field2: calcField.field2,
      operation: calcField.operation
    });
    // Scroll to top to show the form
    const formCard = document.getElementById('create-calculated-field-card');
    if (formCard) {
      formCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCancelEdit = () => {
    setEditingFieldId(null);
    setNewField({
      label: '',
      field1: '',
      field2: '',
      operation: '+'
    });
  };

  const getFieldLabel = (fieldId: string) => {
    return availableFields.find(f => f.id === fieldId)?.label || fieldId;
  };

  return (
    <div className="space-y-4">
      {/* Create/Edit Calculated Field */}
      <Card id="create-calculated-field-card">
        <CardHeader>
          <CardTitle className="text-sm font-medium">
            {editingFieldId ? 'Edit Calculated Field' : 'Create Calculated Field'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="calc-label">Field Label</Label>
            <Input
              id="calc-label"
              value={newField.label}
              onChange={(e) => setNewField(prev => ({ ...prev, label: e.target.value }))}
              placeholder="e.g., Total Acquisition Costs"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>First Field</Label>
              <div
                onDragOver={(e) => handleDragOver(e, 'field1')}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, 'field1')}
                className={cn(
                  "min-h-[60px] p-3 border-2 border-dashed rounded-lg flex items-center justify-center transition-colors",
                  dropTarget === 'field1' && "border-primary bg-primary/5",
                  newField.field1 && "border-solid border-primary/20 bg-muted/50"
                )}
              >
                {newField.field1 ? (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{getFieldLabel(newField.field1)}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5"
                      onClick={() => setNewField(prev => ({ ...prev, field1: '' }))}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">Drag field here</span>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Operation</Label>
              <Select
                value={newField.operation}
                onValueChange={(value) => setNewField(prev => ({ ...prev, operation: value as '+' | '-' | '*' | '/' | '%' }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="+">+ (Add)</SelectItem>
                  <SelectItem value="-">- (Subtract)</SelectItem>
                  <SelectItem value="*">× (Multiply)</SelectItem>
                  <SelectItem value="/">÷ (Divide)</SelectItem>
                  <SelectItem value="%">% (Percentage)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Second Field</Label>
            <div
              onDragOver={(e) => handleDragOver(e, 'field2')}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, 'field2')}
              className={cn(
                "min-h-[60px] p-3 border-2 border-dashed rounded-lg flex items-center justify-center transition-colors",
                dropTarget === 'field2' && "border-primary bg-primary/5",
                newField.field2 && "border-solid border-primary/20 bg-muted/50"
              )}
            >
              {newField.field2 ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{getFieldLabel(newField.field2)}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5"
                    onClick={() => setNewField(prev => ({ ...prev, field2: '' }))}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <span className="text-sm text-muted-foreground">Drag field here</span>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              onClick={handleAddOrUpdateCalculatedField}
              disabled={!newField.label?.trim() || !newField.field1 || !newField.field2 || !newField.operation}
              className="flex-1"
            >
              {editingFieldId ? (
                <>
                  <Pencil className="h-4 w-4 mr-2" />
                  Update Calculated Field
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Calculated Field
                </>
              )}
            </Button>
            {editingFieldId && (
              <Button
                type="button"
                variant="outline"
                onClick={handleCancelEdit}
                className="flex-1"
              >
                Cancel
              </Button>
            )}
          </div>
          {(!newField.label?.trim() || !newField.field1 || !newField.field2) && (
            <p className="text-xs text-muted-foreground text-center mt-2">
              {!newField.label?.trim() && 'Please enter a field label. '}
              {!newField.field1 && 'Please drag a field to "First Field". '}
              {!newField.field2 && 'Please drag a field to "Second Field".'}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Available Fields for Dragging */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Available Fields (Drag to use)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {availableFields.map((field) => (
              <div
                key={field.id}
                draggable
                onDragStart={(e) => handleDragStart(e, field.id)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 bg-muted rounded-md cursor-move hover:bg-muted/80 transition-colors",
                  draggedFieldId === field.id && "opacity-50"
                )}
              >
                <GripVertical className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{field.label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Existing Calculated Fields */}
      {calculatedFields.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Calculated Fields</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {calculatedFields.map((calcField) => (
                <div
                  key={calcField.id}
                  className={cn(
                    "flex items-center gap-2 p-3 bg-background border rounded-md",
                    editingFieldId === calcField.id && "border-primary bg-primary/5"
                  )}
                >
                  <Calculator className="h-4 w-4 text-muted-foreground" />
                  <span className="flex-1 text-sm font-medium">{calcField.label}</span>
                  <span className="text-xs text-muted-foreground">
                    {getFieldLabel(calcField.field1)} {calcField.operation} {getFieldLabel(calcField.field2)}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => handleStartEdit(calcField)}
                  >
                    <Pencil className="h-3 w-3" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => onCalculatedFieldRemove(calcField.id)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
