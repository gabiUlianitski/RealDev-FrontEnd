import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GripVertical, X, Plus, Calculator, Pencil } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FieldDefinition {
  id: string;
  label: string;
  name: string;
  type: 'number' | 'text' | 'select';
  step?: number;
  required?: boolean;
  readOnly?: boolean;
  options?: { value: string; label: string }[];
}

export const AVAILABLE_FIELDS: FieldDefinition[] = [
  { id: 'land_area_sqm', label: 'Land Area (sqm)', name: 'land_area_sqm', type: 'number', step: 0.01 },
  { id: 'total_living_area_sqm', label: 'Total Living Area (sqm)', name: 'total_living_area_sqm', type: 'number', step: 0.01 },
  { id: 'total_commercial_area_sqm', label: 'Total Commercial Area (sqm)', name: 'total_commercial_area_sqm', type: 'number', step: 0.01 },
  { id: 'gross_area_sqm', label: 'GBA - Gross Building Area (sqm)', name: 'gross_area_sqm', type: 'number', step: 0.01 },
  { id: 'num_living_units', label: 'Number of Living Units', name: 'num_living_units', type: 'number', step: 1 },
  { id: 'num_commercial_units', label: 'Number of Commercial Units', name: 'num_commercial_units', type: 'number', step: 1 },
  { id: 'total_parking_lots', label: 'Total Parking Lots', name: 'total_parking_lots', type: 'number', step: 1 },
  { id: 'total_garages', label: 'Total Garages', name: 'total_garages', type: 'number', step: 1 },
];

export interface CalculatedField {
  id: string;
  label: string;
  field1: string;
  field2: string;
  operation: '+' | '-' | '*' | '/' | '%';
}

interface DraggableFieldManagerProps {
  visibleFields: string[];
  onFieldsChange: (fields: string[]) => void;
  onFieldRemove: (fieldId: string) => void;
  calculatedFields: CalculatedField[];
  onCalculatedFieldsChange: (fields: CalculatedField[]) => void;
  onCalculatedFieldRemove: (fieldId: string) => void;
}

export function DraggableFieldManager({ 
  visibleFields, 
  onFieldsChange, 
  onFieldRemove,
  calculatedFields,
  onCalculatedFieldsChange,
  onCalculatedFieldRemove
}: DraggableFieldManagerProps) {
  const [draggedField, setDraggedField] = useState<string | null>(null);
  const [draggedOverIndex, setDraggedOverIndex] = useState<number | null>(null);

  // Get available fields (not yet visible)
  const availableFields = AVAILABLE_FIELDS.filter(
    field => !visibleFields.includes(field.id)
  );

  // Get available calculated fields (not yet visible)
  const availableCalculatedFields = calculatedFields.filter(
    calcField => !visibleFields.includes(calcField.id)
  );

  // Get visible field definitions (both regular and calculated)
  const visibleFieldDefinitions = visibleFields.map(id => {
    // Check if it's a regular field
    const regularField = AVAILABLE_FIELDS.find(f => f.id === id);
    if (regularField) return { type: 'regular' as const, id, field: regularField };
    
    // Check if it's a calculated field
    const calcField = calculatedFields.find(f => f.id === id);
    if (calcField) return { type: 'calculated' as const, id, field: calcField };
    
    return null;
  }).filter((f): f is { type: 'regular' | 'calculated'; id: string; field: FieldDefinition | CalculatedField } => f !== null);

  const handleDragStart = (e: React.DragEvent, fieldId: string) => {
    setDraggedField(fieldId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', fieldId);
  };

  const handleDragOver = (e: React.DragEvent, index?: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (index !== undefined) {
      setDraggedOverIndex(index);
    }
  };

  const handleDragLeave = () => {
    setDraggedOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, targetIndex?: number) => {
    e.preventDefault();
    const fieldId = e.dataTransfer.getData('text/plain');
    
    if (!fieldId) return;

    // If dropping from available fields or calculated fields to form
    if (availableFields.some(f => f.id === fieldId) || availableCalculatedFields.some(f => f.id === fieldId)) {
      if (targetIndex !== undefined) {
        // Insert at specific position
        const newFields = [...visibleFields];
        newFields.splice(targetIndex, 0, fieldId);
        onFieldsChange(newFields);
      } else {
        // Append to end
        onFieldsChange([...visibleFields, fieldId]);
      }
    } 
    // If reordering within visible fields
    else if (visibleFields.includes(fieldId)) {
      const sourceIndex = visibleFields.indexOf(fieldId);
      if (targetIndex !== undefined && sourceIndex !== targetIndex) {
        const newFields = [...visibleFields];
        newFields.splice(sourceIndex, 1);
        newFields.splice(targetIndex, 0, fieldId);
        onFieldsChange(newFields);
      }
    }

    setDraggedField(null);
    setDraggedOverIndex(null);
  };

  const handleDropOnForm = (e: React.DragEvent) => {
    handleDrop(e);
  };

  return (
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
                    draggable
                    onDragStart={(e) => handleDragStart(e, field.id)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 bg-muted rounded-md cursor-move hover:bg-muted/80 transition-colors",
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
                  const field1Label = AVAILABLE_FIELDS.find(f => f.id === calcField.field1)?.label || calcField.field1;
                  const field2Label = AVAILABLE_FIELDS.find(f => f.id === calcField.field2)?.label || calcField.field2;
                  
                  return (
                    <div
                      key={calcField.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, calcField.id)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2 bg-primary/10 rounded-md cursor-move hover:bg-primary/20 transition-colors border border-primary/20",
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
              onDragOver={(e) => handleDragOver(e)}
              onDrop={handleDropOnForm}
              className={cn(
                "min-h-[200px] p-4 border-2 border-dashed rounded-lg transition-colors",
                draggedField && "border-primary bg-primary/5"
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
                    const fieldLabel = item.type === 'regular' ? item.field.label : item.field.label;
                    const isCalculated = item.type === 'calculated';
                    
                    return (
                      <div
                        key={fieldId}
                        draggable
                        onDragStart={(e) => handleDragStart(e, fieldId)}
                        onDragOver={(e) => handleDragOver(e, index)}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, index)}
                        className={cn(
                          "flex items-center gap-2 p-3 bg-background border rounded-md cursor-move hover:bg-muted/50 transition-colors",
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
                          onClick={() => onFieldRemove(fieldId)}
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
          calculatedFields={calculatedFields}
          onCalculatedFieldsChange={onCalculatedFieldsChange}
          onCalculatedFieldRemove={onCalculatedFieldRemove}
          availableFields={AVAILABLE_FIELDS.concat(
            visibleFieldDefinitions.map(f => ({
              id: f.id,
              label: f.label,
              name: f.name,
              type: f.type,
              step: f.step
            }))
          )}
        />
      </TabsContent>
    </Tabs>
  );
}

interface CalculatedFieldsTabProps {
  calculatedFields: CalculatedField[];
  onCalculatedFieldsChange: (fields: CalculatedField[]) => void;
  onCalculatedFieldRemove: (fieldId: string) => void;
  availableFields: FieldDefinition[];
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
              placeholder="e.g., Total Units"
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
