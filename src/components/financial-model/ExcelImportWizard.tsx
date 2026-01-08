import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, FileSpreadsheet, ChevronRight, ChevronLeft, CheckCircle2 } from 'lucide-react';
import { gridImport } from '@/lib/api';
import { toast } from 'sonner';

interface ExcelImportWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tableName: string;
  projectId?: string;
  onImportComplete?: () => void;
}

interface Tab {
  name: string;
  index: number;
}

interface Header {
  index: number;
  name: string;
  selected: boolean;
}

type WizardStep = 'file' | 'tabs' | 'headers' | 'confirm';

export function ExcelImportWizard({
  open,
  onOpenChange,
  tableName,
  projectId,
  onImportComplete,
}: ExcelImportWizardProps) {
  const [step, setStep] = useState<WizardStep>('file');
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  
  // Step 1: File parsing results
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [selectedTab, setSelectedTab] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'excel' | 'csv'>('excel');
  
  // Step 2-3: Header selection
  const [headers, setHeaders] = useState<Header[]>([]);
  const [headerRow, setHeaderRow] = useState(0);
  const [sampleData, setSampleData] = useState<any[]>([]);
  const [rawData, setRawData] = useState<any[][]>([]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Validate file type
    const extension = selectedFile.name.split('.').pop()?.toLowerCase();
    if (!['xlsx', 'xls', 'csv'].includes(extension || '')) {
      toast.error('Please select an Excel (.xlsx, .xls) or CSV file');
      return;
    }

    setFile(selectedFile);
    setLoading(true);

    try {
      const result = await gridImport.parseFile(selectedFile);
      
      setFileType(result.fileType);
      setTabs(result.tabs || []);
      
      if (result.fileType === 'csv' || result.tabs.length === 1) {
        // CSV or single sheet - go directly to header selection
        setSelectedTab(result.selectedTab || result.tabs[0]?.name);
        setHeaders(result.headers || []);
        setSampleData(result.sampleData || []);
        setRawData(result.rawData || []);
        setHeaderRow(result.headerRow || 0);
        setStep('headers');
      } else {
        // Multiple sheets - show tab selection
        setStep('tabs');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to parse file');
      setFile(null);
    } finally {
      setLoading(false);
    }
  };

  const handleTabSelect = async (tabName: string) => {
    if (!file) return;

    setSelectedTab(tabName);
    setLoading(true);

    try {
      const result = await gridImport.parseSheet(file, tabName, headerRow);
      setHeaders(result.headers || []);
      setSampleData(result.sampleData || []);
      setRawData(result.rawData || []);
      setHeaderRow(result.headerRow || 0);
      setStep('headers');
    } catch (error: any) {
      toast.error(error.message || 'Failed to parse sheet');
    } finally {
      setLoading(false);
    }
  };

  const handleHeaderRowChange = async (newHeaderRow: number) => {
    if (!file || !selectedTab) return;

    setHeaderRow(newHeaderRow);
    setLoading(true);

    try {
      const result = await gridImport.parseSheet(file, selectedTab, newHeaderRow);
      setHeaders(result.headers || []);
      setSampleData(result.sampleData || []);
      setRawData(result.rawData || []);
    } catch (error: any) {
      toast.error(error.message || 'Failed to parse with new header row');
    } finally {
      setLoading(false);
    }
  };

  const handleColumnToggle = (index: number) => {
    setHeaders(prev =>
      prev.map((h, i) => (i === index ? { ...h, selected: !h.selected } : h))
    );
  };

  const handleSelectAll = () => {
    const allSelected = headers.every(h => h.selected);
    setHeaders(prev => prev.map(h => ({ ...h, selected: !allSelected })));
  };

  const handleImport = async () => {
    if (!file) return;
    
    // For CSV, selectedTab might not be set, which is fine
    if (fileType === 'excel' && !selectedTab) {
      toast.error('Please select a sheet/tab');
      return;
    }

    const selectedColumns = headers
      .filter(h => h.selected)
      .map(h => h.index);

    if (selectedColumns.length === 0) {
      toast.error('Please select at least one column to import');
      return;
    }

    setLoading(true);
    setStep('confirm');

    try {
      const importOptions = {
        sheetName: fileType === 'excel' ? selectedTab : undefined,
        headerRow,
        selectedColumns,
      };
      
      console.log('Importing with options:', {
        tableName,
        projectId,
        fileType,
        ...importOptions
      });
      
      await gridImport.importGrid(file, tableName, projectId, importOptions);

      toast.success('Grid imported successfully!');
      handleClose();
      onImportComplete?.();
    } catch (error: any) {
      console.error('Import error:', error);
      toast.error(error.message || 'Failed to import grid');
      setStep('headers');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFile(null);
    setStep('file');
    setTabs([]);
    setSelectedTab(null);
    setHeaders([]);
    setSampleData([]);
    setRawData([]);
    setHeaderRow(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onOpenChange(false);
  };

  const selectedColumnsCount = headers.filter(h => h.selected).length;
  const canProceed = selectedColumnsCount > 0;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-6xl w-[90vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import Excel/CSV File</DialogTitle>
          <DialogDescription>
            {step === 'file' && 'Select an Excel or CSV file to import'}
            {step === 'tabs' && 'Select the sheet/tab to import'}
            {step === 'headers' && 'Configure headers and select columns'}
            {step === 'confirm' && 'Importing data...'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Step 1: File Selection */}
          {step === 'file' && (
            <div className="space-y-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-8">
                    <FileSpreadsheet className="h-12 w-12 text-gray-400 mb-4" />
                    <Label htmlFor="file-upload" className="cursor-pointer">
                      <span className="text-sm font-medium text-primary hover:underline">
                        Click to upload
                      </span>
                      <span className="text-sm text-muted-foreground"> or drag and drop</span>
                    </Label>
                    <Input
                      ref={fileInputRef}
                      id="file-upload"
                      name="file-upload"
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      Excel (.xlsx, .xls) or CSV files only
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Step 2: Tab Selection */}
          {step === 'tabs' && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Select Sheet/Tab</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    {tabs.map((tab) => (
                      <Button
                        key={tab.index}
                        variant={selectedTab === tab.name ? 'default' : 'outline'}
                        onClick={() => handleTabSelect(tab.name)}
                        className="h-auto py-4"
                      >
                        {tab.name}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Step 3: Header Selection */}
          {step === 'headers' && (
            <div className="space-y-4">
              {/* Header Row Selection */}
              <Card>
                <CardHeader>
                  <CardTitle>Header Row</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <Label htmlFor="header-row">Row number (starting from 0):</Label>
                    <Input
                      id="header-row"
                      name="header-row"
                      type="number"
                      min="0"
                      value={headerRow}
                      onChange={(e) => {
                        const newRow = parseInt(e.target.value) || 0;
                        handleHeaderRowChange(newRow);
                      }}
                      className="w-24"
                    />
                    <span className="text-sm text-muted-foreground">
                      {rawData.length > 0 && `(File has ${rawData.length} rows)`}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Column Selection */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Select Columns to Import</CardTitle>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleSelectAll}
                    >
                      {headers.every(h => h.selected) ? 'Deselect All' : 'Select All'}
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {selectedColumnsCount} of {headers.length} columns selected
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="max-h-64 overflow-y-auto border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12"></TableHead>
                          <TableHead className="w-24">Index</TableHead>
                          <TableHead>Column Name</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {headers.map((header) => (
                          <TableRow key={header.index}>
                            <TableCell>
                              <Checkbox
                                checked={header.selected}
                                onCheckedChange={() => handleColumnToggle(header.index)}
                              />
                            </TableCell>
                            <TableCell className="w-24">{header.index}</TableCell>
                            <TableCell className="font-medium truncate" title={header.name || `Column ${header.index + 1}`}>
                              {header.name || `Column ${header.index + 1}`}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              {/* Sample Data Preview */}
              {sampleData.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Data Preview</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Showing first {sampleData.length} rows
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="max-h-64 overflow-auto border rounded-lg">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            {headers
                              .filter(h => h.selected)
                              .map((header) => (
                                <TableHead key={header.index}>{header.name}</TableHead>
                              ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {sampleData.map((row, idx) => (
                            <TableRow key={idx}>
                              {headers
                                .filter(h => h.selected)
                                .map((header) => (
                                  <TableCell key={header.index}>
                                    {row[header.name] || ''}
                                  </TableCell>
                                ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Step 4: Confirmation */}
          {step === 'confirm' && (
            <div className="flex flex-col items-center justify-center py-8">
              <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
              <p className="text-lg font-medium">Importing data...</p>
              <p className="text-sm text-muted-foreground mt-2">
                Please wait while we create the table and import your data
              </p>
            </div>
          )}

          {/* Navigation Buttons */}
          {step !== 'file' && step !== 'confirm' && (
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => {
                  if (step === 'headers' && tabs.length > 1) {
                    setStep('tabs');
                  } else {
                    setStep('file');
                    handleClose();
                  }
                }}
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <Button
                onClick={handleImport}
                disabled={!canProceed || loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Import
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          )}

          {step === 'file' && (
            <div className="flex justify-end">
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
