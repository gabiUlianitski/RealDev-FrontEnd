/**
 * UNIVERSAL GRID IMPORT REPLACEMENT
 * 
 * Use this component to replace ANY old file input that imports Excel files.
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ExcelImportWizard } from './ExcelImportWizard';
import { Upload } from 'lucide-react';

interface UniversalGridImportProps {
  /** Name of the tab/grid */
  tabName: string;
  /** Project ID */
  projectId?: string;
  /** Called after import completes */
  onImportComplete?: () => void;
  /** Button variant */
  variant?: 'default' | 'outline' | 'ghost' | 'link' | 'destructive' | 'secondary';
  /** Button size */
  size?: 'default' | 'sm' | 'lg' | 'icon';
  /** Custom button text */
  children?: React.ReactNode;
  /** Optional: Custom className */
  className?: string;
}

export function UniversalGridImport({
  tabName,
  projectId,
  onImportComplete,
  variant = 'outline',
  size = 'default',
  children,
  className,
}: UniversalGridImportProps) {
  const [wizardOpen, setWizardOpen] = useState(false);
  
  // Sanitize tab name for table name - backend will add 'grid_' prefix
  const sanitizedTabName = tabName
    .replace(/[^a-zA-Z0-9_]/g, '_')
    .toLowerCase();
  const tableName = sanitizedTabName; // Backend adds 'grid_' prefix

  return (
    <>
      <Button
        onClick={() => setWizardOpen(true)}
        variant={variant}
        size={size}
        className={className}
      >
        {children || (
          <>
            <Upload className="h-4 w-4 mr-2" />
            Import from Excel/CSV
          </>
        )}
      </Button>

      <ExcelImportWizard
        open={wizardOpen}
        onOpenChange={setWizardOpen}
        tableName={tableName}
        projectId={projectId}
        onImportComplete={onImportComplete}
      />
    </>
  );
}
