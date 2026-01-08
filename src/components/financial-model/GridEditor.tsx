import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
// Native checkbox is used to avoid Radix UI ref composition issues
// Native select is used for pagination to avoid Radix UI ref composition issues
import { Plus, Trash2, Save, Loader2, GripVertical, Filter, X, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import { gridImport } from '@/lib/api';
import { projectFinancialModel } from '@/lib/api';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useFinancialModel } from '@/hooks/useFinancialModel';
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface GridEditorProps {
  tableName: string;
  projectId?: string;
  columns?: Array<{ name: string; originalName: string; type: string }>;
  initialData?: any[];
}

export function GridEditor({ tableName, projectId, columns: initialColumns, initialData }: GridEditorProps) {
  const [columns, setColumns] = useState<Array<{ name: string; originalName: string; type: string }>>(initialColumns || []);
  const [data, setData] = useState<any[]>(initialData || []);
  const [isLoading, setIsLoading] = useState(false);
  const [editingRow, setEditingRow] = useState<number | null>(null);
  const [newRow, setNewRow] = useState<Record<string, any>>({});
  
  // Enhanced features state
  const [columnOrder, setColumnOrder] = useState<string[]>([]);
  const [visibleColumns, setVisibleColumns] = useState<Set<string>>(new Set());
  const configLoadedRef = useRef(false);
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});
  const [globalFilter, setGlobalFilter] = useState('');
  const [draggedColumn, setDraggedColumn] = useState<string | null>(null);
  const [draggedOverColumn, setDraggedOverColumn] = useState<string | null>(null);
  const [showColumnFilterDropdown, setShowColumnFilterDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isSavingRef = useRef(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowColumnFilterDropdown(false);
      }
    };

    if (showColumnFilterDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showColumnFilterDropdown]);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(50);

  // Load grid configuration (save uses direct API to avoid query invalidation)
  const { data: financialModel } = useFinancialModel(projectId || '');
  
  // Load saved column configuration
  const loadGridConfig = () => {
    if (!projectId || !financialModel?.financial_model_data?.gridConfigs) return;
    
    const config = financialModel.financial_model_data.gridConfigs[tableName];
    if (config) {
      if (config.columnOrder && config.columnOrder.length > 0) {
        setColumnOrder(config.columnOrder);
      }
      if (config.visibleColumns && Array.isArray(config.visibleColumns)) {
        setVisibleColumns(new Set(config.visibleColumns));
      }
    }
  };
  
  // Save grid configuration with debouncing to prevent rapid repeated saves
  // Uses direct API call instead of mutation to avoid query invalidation and re-renders
  const saveGridConfig = async (newColumnOrder?: string[], newVisibleColumns?: Set<string>) => {
    if (!projectId) {
      console.warn('Cannot save grid config: no projectId');
      return;
    }
    
    // Prevent multiple simultaneous saves
    if (isSavingRef.current) {
      console.log('⏳ Save already in progress, skipping');
      return;
    }
    
    isSavingRef.current = true;
    
    try {
      // Get fresh financial model data to ensure we have the latest
      const { data: currentFinancialModel } = await projectFinancialModel.get(projectId);
      const currentData = currentFinancialModel?.financial_model_data || {};
      const gridConfigs = { ...(currentData.gridConfigs || {}) };
      
      // Use provided values or get from state
      const orderToSave = newColumnOrder || columnOrder;
      const visibleToSave = newVisibleColumns || visibleColumns;
      
      gridConfigs[tableName] = {
        columnOrder: orderToSave,
        visibleColumns: Array.from(visibleToSave)
      };
      
      console.log('💾 Saving grid config:', {
        tableName,
        columnOrder: orderToSave,
        visibleColumns: Array.from(visibleToSave)
      });
      
      // Use direct API call instead of mutation to avoid query invalidation
      // This prevents cascading re-renders that cause the infinite loop
      await projectFinancialModel.update(projectId, {
        financial_model_data: {
          ...currentData,
          gridConfigs
        }
      });
      
      console.log('✅ Grid config saved successfully');
    } catch (error) {
      console.error('❌ Failed to save grid config:', error);
      toast.error('Failed to save column preferences');
    } finally {
      isSavingRef.current = false;
    }
  };
  
  useEffect(() => {
    configLoadedRef.current = false; // Reset when tableName changes
    loadGridData();
  }, [tableName, projectId]);
  
  // Load saved config when financial model becomes available (only once per table)
  useEffect(() => {
    if (financialModel && columns.length > 0 && !configLoadedRef.current && columnOrder.length === 0) {
      const savedConfig = financialModel?.financial_model_data?.gridConfigs?.[tableName];
      if (savedConfig) {
        const dataColumnNames = columns
          .filter(col => !['id', 'created_at', 'updated_at', 'project_id'].includes(col.name))
          .map(c => c.name);
        
        if (savedConfig.columnOrder && savedConfig.columnOrder.length > 0) {
          const mergedOrder = [...savedConfig.columnOrder];
          dataColumnNames.forEach(name => {
            if (!mergedOrder.includes(name)) {
              mergedOrder.push(name);
            }
          });
          setColumnOrder(mergedOrder);
          configLoadedRef.current = true;
        }
        
        if (savedConfig.visibleColumns && Array.isArray(savedConfig.visibleColumns)) {
          const savedVisible = new Set(savedConfig.visibleColumns);
          dataColumnNames.forEach(name => savedVisible.add(name));
          setVisibleColumns(savedVisible);
        }
      }
    }
  }, [financialModel, tableName]);

  const loadGridData = async () => {
    setIsLoading(true);
    try {
      const { data: gridData, error } = await gridImport.getGridData(tableName, projectId);
      if (error) {
        toast.error(`Failed to load grid: ${error.message}`);
        return;
      }
      if (gridData) {
        // Backend returns columns as {column_name, data_type}
        // Convert to {name, originalName, type} format expected by GridEditor
        // Note: column_name is already sanitized (e.g., "anz_" not "Anz.")
        const mappedColumns = (gridData.columns || []).map((col: any) => ({
          name: col.column_name || col.name,
          originalName: col.column_name || col.name, // Will be sanitized, but that's what's in DB
          type: col.data_type || col.type || 'TEXT'
        }));
        
        // Filter out system columns
        const dataColumns = mappedColumns.filter(col => 
          !['id', 'created_at', 'updated_at', 'project_id'].includes(col.name)
        );
        
        setColumns(mappedColumns);
        setData(gridData.data || []);
        
        // Initialize column order and visibility only if not already loaded
        // Saved config will be loaded in the useEffect above when financialModel is available
        if (!configLoadedRef.current) {
          const dataColumnNames = dataColumns.map(c => c.name);
          const savedConfig = financialModel?.financial_model_data?.gridConfigs?.[tableName];
          
          if (savedConfig && savedConfig.columnOrder && savedConfig.columnOrder.length > 0) {
            // Use saved order, but merge in any new columns
            const savedOrder = savedConfig.columnOrder;
            const mergedOrder = [...savedOrder];
            dataColumnNames.forEach(name => {
              if (!mergedOrder.includes(name)) {
                mergedOrder.push(name);
              }
            });
            setColumnOrder(mergedOrder);
            configLoadedRef.current = true;
          } else {
            // No saved config, use default order
            setColumnOrder(dataColumnNames);
          }
          
          if (savedConfig && savedConfig.visibleColumns && Array.isArray(savedConfig.visibleColumns)) {
            // Use saved visibility, but add any new columns
            const savedVisible = new Set(savedConfig.visibleColumns);
            dataColumnNames.forEach(name => savedVisible.add(name));
            setVisibleColumns(savedVisible);
          } else if (!configLoadedRef.current) {
            // No saved config, use default visibility (all visible)
            setVisibleColumns(new Set(dataColumnNames));
          }
        }
        
        // Debug: Check if column names match data keys
        const sampleRow = gridData.data?.[0];
        if (sampleRow) {
          const rowKeys = Object.keys(sampleRow);
          const columnNames = dataColumns.map(c => c.name);
          const missingColumns = columnNames.filter(name => !rowKeys.includes(name));
          const extraKeys = rowKeys.filter(key => !columnNames.includes(key) && !['id', 'created_at', 'updated_at', 'project_id'].includes(key));
          
          console.log('🔍 GridEditor Debug:', {
            tableName,
            columnsCount: mappedColumns.length,
            dataColumnsCount: dataColumns.length,
            dataCount: (gridData.data || []).length,
            columnNames,
            rowKeys,
            missingColumns,
            extraKeys,
            sampleRow
          });
          
          if (missingColumns.length > 0 || extraKeys.length > 0) {
            console.warn('⚠️ Column name mismatch detected!', { missingColumns, extraKeys });
          }
        }
      }
    } catch (error) {
      console.error('Error loading grid:', error);
      toast.error('Failed to load grid data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveRow = async (rowIndex: number) => {
    const row = data[rowIndex];
    if (!row.id) {
      toast.error('Cannot save row without ID');
      return;
    }

    setIsLoading(true);
    try {
      const updates: Record<string, any> = {};
      columns.forEach(col => {
        const colKey = col.name || col.column_name;
        if (colKey !== 'id' && colKey !== 'created_at' && colKey !== 'updated_at' && colKey !== 'project_id') {
          const rowValue = row[colKey] ?? row[colKey?.toLowerCase()] ?? row[colKey?.toUpperCase()];
          updates[colKey] = rowValue;
        }
      });

      const { error } = await gridImport.updateRow(tableName, row.id, updates);
      if (error) {
        toast.error(`Failed to save: ${error.message}`);
        return;
      }
      
      setEditingRow(null);
      toast.success('Row saved successfully');
      loadGridData();
    } catch (error) {
      console.error('Error saving row:', error);
      toast.error('Failed to save row');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddRow = async () => {
    setIsLoading(true);
    try {
      const rowData: Record<string, any> = { ...newRow };
      if (projectId) {
        rowData.project_id = projectId;
      }

      const { data: newRowData, error } = await gridImport.insertRow(tableName, rowData);
      if (error) {
        toast.error(`Failed to add row: ${error.message}`);
        return;
      }

      setNewRow({});
      toast.success('Row added successfully');
      loadGridData();
    } catch (error) {
      console.error('Error adding row:', error);
      toast.error('Failed to add row');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteRow = async (id: number) => {
    if (!confirm('Are you sure you want to delete this row?')) return;

    setIsLoading(true);
    try {
      const { error } = await gridImport.deleteRow(tableName, id);
      if (error) {
        toast.error(`Failed to delete: ${error.message}`);
        return;
      }

      toast.success('Row deleted successfully');
      loadGridData();
    } catch (error) {
      console.error('Error deleting row:', error);
      toast.error('Failed to delete row');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCellChange = (rowIndex: number, columnName: string, value: any) => {
    const newData = [...data];
    newData[rowIndex] = {
      ...newData[rowIndex],
      [columnName]: value
    };
    setData(newData);
  };

  // Get display columns in the correct order, filtered by visibility
  const displayColumns = useMemo(() => {
    const systemColumns = ['id', 'created_at', 'updated_at', 'project_id'];
    const ordered = columnOrder.length > 0 
      ? columnOrder.map(name => columns.find(col => col.name === name)).filter(Boolean) as typeof columns
      : columns.filter(col => !systemColumns.includes(col.name));
    
    return ordered.filter(col => {
      const colName = col.name || col.column_name;
      return !systemColumns.includes(colName) && visibleColumns.has(colName);
    });
  }, [columns, columnOrder, visibleColumns]);

  // Filter data based on column filters and global filter
  const filteredData = useMemo(() => {
    let filtered = [...data];
    
    // Apply global filter
    if (globalFilter.trim()) {
      const searchTerm = globalFilter.toLowerCase();
      filtered = filtered.filter(row => {
        return displayColumns.some(col => {
          const colKey = col.name || col.column_name;
          const value = String(row[colKey] || '').toLowerCase();
          return value.includes(searchTerm);
        });
      });
    }
    
    // Apply column-specific filters
    Object.entries(columnFilters).forEach(([colName, filterValue]) => {
      if (filterValue.trim()) {
        const searchTerm = filterValue.toLowerCase();
        filtered = filtered.filter(row => {
          const value = String(row[colName] || '').toLowerCase();
          return value.includes(searchTerm);
        });
      }
    });
    
    return filtered;
  }, [data, displayColumns, globalFilter, columnFilters]);

  // Paginated data
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, currentPage, itemsPerPage]);

  // Pagination info
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startItem = filteredData.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, filteredData.length);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [globalFilter, columnFilters]);

  // Calculate sums for numeric columns
  const columnSums = useMemo(() => {
    const sums: Record<string, number> = {};
    displayColumns.forEach(col => {
      if (col.type === 'INTEGER' || col.type === 'NUMERIC' || col.type === 'numeric' || col.type === 'integer') {
        const colKey = col.name || col.column_name;
        const sum = filteredData.reduce((acc, row) => {
          const value = parseFloat(row[colKey] || 0);
          return acc + (isNaN(value) ? 0 : value);
        }, 0);
        sums[colKey] = sum;
      }
    });
    return sums;
  }, [displayColumns, filteredData]);

  // Drag and drop handlers for columns
  const handleColumnDragStart = (e: React.DragEvent, columnName: string) => {
    setDraggedColumn(columnName);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', columnName);
  };

  const handleColumnDragOver = (e: React.DragEvent, columnName: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDraggedOverColumn(columnName);
  };

  const handleColumnDragLeave = () => {
    setDraggedOverColumn(null);
  };

  const handleColumnDrop = async (e: React.DragEvent, targetColumnName: string) => {
    e.preventDefault();
    if (!draggedColumn || draggedColumn === targetColumnName) {
      setDraggedColumn(null);
      setDraggedOverColumn(null);
      return;
    }

    const newOrder = [...columnOrder];
    const sourceIndex = newOrder.indexOf(draggedColumn);
    const targetIndex = newOrder.indexOf(targetColumnName);

    if (sourceIndex !== -1 && targetIndex !== -1) {
      newOrder.splice(sourceIndex, 1);
      newOrder.splice(targetIndex, 0, draggedColumn);
      setColumnOrder(newOrder);
      
      // Save configuration with new order
      await saveGridConfig(newOrder, undefined);
    }

    setDraggedColumn(null);
    setDraggedOverColumn(null);
  };

  const toggleColumnVisibility = (columnName: string) => {
    const newVisible = new Set(visibleColumns);
    if (newVisible.has(columnName)) {
      newVisible.delete(columnName);
    } else {
      newVisible.add(columnName);
    }
    
    // Update state first
    setVisibleColumns(newVisible);
    
    // Debounce save to prevent rapid repeated saves
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    saveTimeoutRef.current = setTimeout(async () => {
      await saveGridConfig(undefined, newVisible);
    }, 300); // Wait 300ms after last change before saving
  };

  if (isLoading && data.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-sm text-muted-foreground">Loading grid data...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Grid Data</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative" ref={dropdownRef}>
                <Button
                  type="button"
                  onClick={() => setShowColumnFilterDropdown(!showColumnFilterDropdown)}
                  variant="outline"
                  size="sm"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Filter Columns
                  <ChevronDown className={cn("h-4 w-4 ml-2 transition-transform", showColumnFilterDropdown && "rotate-180")} />
                </Button>
                
                {showColumnFilterDropdown && (
                  <div className="absolute right-0 mt-2 w-64 bg-background border rounded-md shadow-lg z-50 max-h-96 overflow-y-auto">
                    <div className="p-4 space-y-3">
                      <div className="text-sm font-semibold mb-2">Show/Hide Columns</div>
                      <div className="space-y-2">
                        {columns.filter(col => {
                          const colName = col.name || col.column_name;
                          return !['id', 'created_at', 'updated_at', 'project_id'].includes(colName);
                        }).map((col) => (
                          <div
                            key={col.name}
                            className="flex items-center gap-2 hover:bg-muted/50 p-1 rounded cursor-pointer"
                            onClick={() => toggleColumnVisibility(col.name)}
                          >
                            {/* Using native checkbox to avoid Radix UI ref composition issues */}
                            <input
                              type="checkbox"
                              id={`col-${col.name}`}
                              checked={visibleColumns.has(col.name)}
                              onChange={() => {}} // Handled by parent div onClick
                              className="h-4 w-4 rounded border border-primary pointer-events-none"
                            />
                            <span className="text-sm flex-1 select-none">
                              {col.originalName}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <Button
                type="button"
                onClick={loadGridData}
                variant="outline"
                size="sm"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Loading...
                  </>
                ) : (
                  'Refresh'
                )}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Global Filter */}
          <div className="mb-4">
            <Input
              placeholder="Search all columns..."
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="max-w-sm"
            />
          </div>


          <div 
            className="border rounded-md"
            style={{ 
              maxHeight: '600px',
              overflowX: 'scroll',
              overflowY: 'scroll',
              scrollbarWidth: 'thin',
              WebkitOverflowScrolling: 'touch',
              position: 'relative'
            }}
          >
            <div style={{ width: 'max-content', minWidth: '100%' }}>
              <table 
                className="w-full caption-bottom text-sm"
                style={{ width: 'max-content', minWidth: '100%', tableLayout: 'auto' }}
              >
              <TableHeader className="sticky top-0 bg-background z-10">
                <TableRow key="header-row">
                  {displayColumns.map((col) => {
                    const colKey = col.name || col.column_name;
                    return (
                      <TableHead
                        key={colKey}
                        draggable
                        onDragStart={(e) => handleColumnDragStart(e, colKey)}
                        onDragOver={(e) => handleColumnDragOver(e, colKey)}
                        onDragLeave={handleColumnDragLeave}
                        onDrop={(e) => handleColumnDrop(e, colKey)}
                        className={cn(
                          "cursor-move select-none",
                          draggedOverColumn === colKey && "bg-muted",
                          draggedColumn === colKey && "opacity-50"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <GripVertical className="h-4 w-4 text-muted-foreground" />
                          <span>{col.originalName}</span>
                        </div>
                      </TableHead>
                    );
                  })}
                  <TableHead key="actions-header" className="w-24 sticky right-0 bg-background">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedData.map((row, rowIndex) => {
                  // Find original index in data array for editing
                  const originalIndex = data.findIndex(r => r.id === row.id);
                  return (
                  <TableRow key={row.id || originalIndex}>
                    {displayColumns.map((col) => {
                      // Handle both column_name and name properties, and case-insensitive matching
                      const colKey = col.name || col.column_name;
                      const rowValue = row[colKey] ?? row[colKey?.toLowerCase()] ?? row[colKey?.toUpperCase()] ?? '';
                      return (
                        <TableCell key={colKey} className="whitespace-nowrap" style={{ minWidth: '120px' }}>
                          {editingRow === originalIndex ? (
                            <Input
                              type={col.type === 'INTEGER' || col.type === 'NUMERIC' ? 'number' : 'text'}
                              value={rowValue || ''}
                              onChange={(e) => handleCellChange(originalIndex, colKey, e.target.value)}
                              className="w-full"
                            />
                          ) : (
                            <span>{rowValue || '-'}</span>
                          )}
                        </TableCell>
                      );
                    })}
                    <TableCell key={`actions-${row.id || originalIndex}`} className="sticky right-0 bg-background z-10">
                      <div className="flex items-center gap-2">
                        {editingRow === originalIndex ? (
                          <React.Fragment key={`edit-actions-${row.id || originalIndex}`}>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => handleSaveRow(originalIndex)}
                              disabled={isLoading}
                            >
                              <Save className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingRow(null)}
                            >
                              Cancel
                            </Button>
                          </React.Fragment>
                        ) : (
                          <React.Fragment key={`view-actions-${row.id || originalIndex}`}>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingRow(originalIndex)}
                            >
                              Edit
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => row.id && handleDeleteRow(row.id)}
                              disabled={isLoading}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </React.Fragment>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                  );
                })}
                
                {/* New row form */}
                <TableRow key="new-row">
                  {displayColumns.map((col) => {
                    const colKey = col.name || col.column_name;
                    return (
                      <TableCell key={colKey} className="whitespace-nowrap" style={{ minWidth: '120px' }}>
                        <Input
                          type={col.type === 'INTEGER' || col.type === 'NUMERIC' ? 'number' : 'text'}
                          placeholder={col.originalName}
                          value={newRow[colKey] || ''}
                          onChange={(e) => setNewRow({ ...newRow, [colKey]: e.target.value })}
                          className="w-full"
                        />
                      </TableCell>
                    );
                  })}
                  <TableCell className="sticky right-0 bg-background z-10">
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleAddRow}
                      disabled={isLoading}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add
                    </Button>
                  </TableCell>
                </TableRow>

                {/* Summary row with count and sums - sticky at bottom with solid background */}
                <TableRow 
                  key="summary-row" 
                  className="font-semibold border-t-2 border-primary"
                  style={{ position: 'sticky', bottom: 0, zIndex: 20 }}
                >
                  {displayColumns.map((col, index) => {
                    const colKey = col.name || col.column_name;
                    const sum = columnSums[colKey];
                    return (
                      <TableCell 
                        key={colKey} 
                        className="whitespace-nowrap py-3 bg-slate-100 dark:bg-slate-800" 
                        style={{ 
                          minWidth: '120px',
                          boxShadow: '0 -2px 4px rgba(0,0,0,0.1)'
                        }}
                      >
                        {index === 0 ? (
                          <span className="text-primary font-bold">
                            Total ({filteredData.length} rows)
                          </span>
                        ) : sum !== undefined ? (
                          <span className="text-primary font-bold">
                            {typeof sum === 'number' && !isNaN(sum) 
                              ? sum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                              : '-'}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                    );
                  })}
                  <TableCell 
                    className="sticky right-0 z-20 py-3 bg-slate-100 dark:bg-slate-800"
                    style={{ 
                      boxShadow: '0 -2px 4px rgba(0,0,0,0.1)'
                    }}
                  >
                    <span className="text-sm font-bold text-primary">Σ Sum</span>
                  </TableCell>
                </TableRow>
              </TableBody>
              </table>
            </div>
          </div>

          {/* Pagination Controls */}
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Items per page:</span>
              {/* Using native select to avoid Radix UI ref composition issues */}
              <select
                value={String(itemsPerPage)}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="h-10 w-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              >
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
                <option value="100">100</option>
                <option value="200">200</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
                <ChevronLeft className="h-4 w-4 -ml-2" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              
              <span className="text-sm text-muted-foreground px-2">
                Page {currentPage} of {totalPages || 1}
              </span>
              
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage >= totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage >= totalPages}
              >
                <ChevronRight className="h-4 w-4" />
                <ChevronRight className="h-4 w-4 -ml-2" />
              </Button>
            </div>

            <div className="text-sm text-muted-foreground">
              {startItem}-{endItem} of {filteredData.length} items
              {filteredData.length !== data.length && ` (${data.length} total)`}
            </div>
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
