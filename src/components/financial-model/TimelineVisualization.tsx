import { useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Calendar, Building2, Home, ShoppingCart, CheckCircle, Copy } from 'lucide-react';

interface TimelineVisualizationProps {
  dates: {
    project_start_date: string;
    construction_start_date: string;
    commissioning_date: string;
    rental_start_date: string;
    rental_stop_date: string;
    sales_start_date: string;
    sales_end_date: string;
    project_end_date: string;
  };
  onDateChange: (field: string, value: string) => void;
  errors?: {
    project_start_date?: { message?: string };
    project_end_date?: { message?: string };
    rental_stop_date?: { message?: string };
    sales_end_date?: { message?: string };
  };
}

interface TimelineEvent {
  id: string;
  label: string;
  startDate: Date | null;
  endDate: Date | null;
  type: 'point' | 'range';
  color: string;
  icon: React.ReactNode;
}

export function TimelineVisualization({ dates, onDateChange, errors }: TimelineVisualizationProps) {
  // Helper function to add days to a date
  const addDays = (dateString: string, days: number): string => {
    if (!dateString) return '';
    const date = new Date(dateString);
    date.setDate(date.getDate() + days);
    return date.toISOString().split('T')[0];
  };

  // Determine which fields should be enabled
  const isProjectStartSet = !!dates.project_start_date;
  const isRentalStartSet = !!dates.rental_start_date;
  const isSalesStartSet = !!dates.sales_start_date;

  // Helper function to find the highest date among all date fields
  const findHighestDate = (currentDates: typeof dates, updatedField: string, updatedValue: string): string | null => {
    const allDates: (string | null)[] = [
      updatedField === 'project_start_date' ? updatedValue : currentDates.project_start_date,
      updatedField === 'construction_start_date' ? updatedValue : currentDates.construction_start_date,
      updatedField === 'commissioning_date' ? updatedValue : currentDates.commissioning_date,
      updatedField === 'rental_start_date' ? updatedValue : currentDates.rental_start_date,
      updatedField === 'rental_stop_date' ? updatedValue : currentDates.rental_stop_date,
      updatedField === 'sales_start_date' ? updatedValue : currentDates.sales_start_date,
      updatedField === 'sales_end_date' ? updatedValue : currentDates.sales_end_date,
      // Don't include project_end_date in the comparison as it should be set based on others
    ];

    const validDates = allDates
      .filter((d): d is string => !!d && d !== '')
      .map(d => new Date(d))
      .filter(d => !isNaN(d.getTime()));

    if (validDates.length === 0) return null;

    const highestDate = new Date(Math.max(...validDates.map(d => d.getTime())));
    return highestDate.toISOString().split('T')[0];
  };

  // Handle date change with auto-fill defaults and auto-update project end date
  const handleDateChange = (field: string, value: string) => {
    // Don't auto-update project_end_date if we're changing project_end_date itself
    if (field !== 'project_end_date') {
      // Create updated dates object for comparison
      const updatedDates = { ...dates, [field]: value };
      
      // Find the highest date among all dates (excluding project_end_date)
      const highestDate = findHighestDate(updatedDates, field, value);
      
      // If we have a highest date and project_end_date is less than or equal to it, update it
      if (highestDate) {
        const currentProjectEnd = dates.project_end_date ? new Date(dates.project_end_date) : null;
        const highestDateObj = new Date(highestDate);
        
        if (!currentProjectEnd || currentProjectEnd <= highestDateObj) {
          // Set project_end_date to be at least 1 day after the highest date
          const newProjectEnd = addDays(highestDate, 1);
          onDateChange('project_end_date', newProjectEnd);
        }
      }
    }

    // Auto-enable and set defaults for dependent fields BEFORE calling onDateChange
    if (field === 'project_start_date' && value) {
      const nextDay = addDays(value, 1);
      // Set defaults only if fields are empty
      if (!dates.construction_start_date) {
        onDateChange('construction_start_date', nextDay);
      }
      if (!dates.commissioning_date) {
        onDateChange('commissioning_date', nextDay);
      }
      if (!dates.rental_start_date) {
        onDateChange('rental_start_date', nextDay);
      }
      if (!dates.sales_start_date) {
        onDateChange('sales_start_date', nextDay);
      }
      if (!dates.project_end_date) {
        onDateChange('project_end_date', nextDay);
      }
    } else if (field === 'rental_start_date' && value && !dates.rental_stop_date) {
      onDateChange('rental_stop_date', addDays(value, 1));
    } else if (field === 'sales_start_date' && value && !dates.sales_end_date) {
      onDateChange('sales_end_date', addDays(value, 1));
    }
    
    // Now update the actual field
    onDateChange(field, value);
  };

  // Handle input focus to select all text for easy copy/paste
  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    // For date inputs, HTML5 date inputs don't support text selection the same way
    // But we can try to select the value for copy/paste
    if (e.target.type === 'date' && e.target.value) {
      // Use multiple attempts with different delays to catch browser's focus behavior
      const attempts = [0, 10, 50, 100, 200];
      attempts.forEach(delay => {
        setTimeout(() => {
          try {
            // Try to select the entire value
            if (e.target.setSelectionRange) {
              const length = e.target.value.length;
              e.target.setSelectionRange(0, length);
            } else {
              e.target.select();
            }
          } catch (err) {
            // If selection fails, try select() method
            try {
              e.target.select();
            } catch (e) {
              // Ignore errors
            }
          }
        }, delay);
      });
    } else {
      e.target.select();
    }
  };

  // Handle mouse down - prevent default and select all
  const handleMouseDown = (e: React.MouseEvent<HTMLInputElement>) => {
    if (e.currentTarget.type === 'date' && e.currentTarget.value) {
      // Don't prevent default, but try to select after focus
      setTimeout(() => {
        try {
          if (e.currentTarget.setSelectionRange) {
            const length = e.currentTarget.value.length;
            e.currentTarget.setSelectionRange(0, length);
          } else {
            e.currentTarget.select();
          }
        } catch (err) {
          // Ignore
        }
      }, 10);
    }
  };

  // Handle key down - allow Ctrl+A to select all
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.currentTarget.type === 'date' && (e.ctrlKey || e.metaKey) && e.key === 'a') {
      e.preventDefault();
      if (e.currentTarget.value) {
        try {
          if (e.currentTarget.setSelectionRange) {
            const length = e.currentTarget.value.length;
            e.currentTarget.setSelectionRange(0, length);
          } else {
            e.currentTarget.select();
          }
        } catch (err) {
          e.currentTarget.select();
        }
      }
    }
  };
  // Organize events by track/level
  const timelineTracks = useMemo(() => {
    const tracks: {
      id: string;
      label: string;
      events: TimelineEvent[];
      color: string;
    }[] = [];

    // Parse dates
    const projectStart = dates.project_start_date ? new Date(dates.project_start_date) : null;
    const projectEnd = dates.project_end_date ? new Date(dates.project_end_date) : null;
    const constructionStart = dates.construction_start_date ? new Date(dates.construction_start_date) : null;
    const commissioning = dates.commissioning_date ? new Date(dates.commissioning_date) : null;
    const rentalStart = dates.rental_start_date ? new Date(dates.rental_start_date) : null;
    const rentalStop = dates.rental_stop_date ? new Date(dates.rental_stop_date) : null;
    const salesStart = dates.sales_start_date ? new Date(dates.sales_start_date) : null;
    const salesEnd = dates.sales_end_date ? new Date(dates.sales_end_date) : null;

    // Track 1: Project (Start and End as range, milestones on this track)
    const projectTrack: TimelineEvent[] = [];
    if (projectStart && projectEnd) {
      projectTrack.push({
        id: 'project_period',
        label: 'Project Period',
        startDate: projectStart,
        endDate: projectEnd,
        type: 'range',
        color: '#3b82f6', // blue-500
        icon: <Calendar className="h-4 w-4" />,
      });
    } else if (projectStart) {
      projectTrack.push({
        id: 'project_start',
        label: 'Project Start',
        startDate: projectStart,
        endDate: null,
        type: 'point',
        color: '#3b82f6',
        icon: <Calendar className="h-4 w-4" />,
      });
    }
    if (projectEnd && (!projectStart || projectEnd.getTime() !== projectStart?.getTime())) {
      projectTrack.push({
        id: 'project_end',
        label: 'Project End',
        startDate: projectEnd,
        endDate: null,
        type: 'point',
        color: '#ef4444', // red-500
        icon: <Calendar className="h-4 w-4" />,
      });
    }
    // Add milestones to project track
    if (constructionStart) {
      projectTrack.push({
        id: 'construction_start',
        label: 'Construction Start',
        startDate: constructionStart,
        endDate: null,
        type: 'point',
        color: '#f97316', // orange-500
        icon: <Building2 className="h-4 w-4" />,
      });
    }
    if (commissioning) {
      projectTrack.push({
        id: 'commissioning',
        label: 'Commissioning',
        startDate: commissioning,
        endDate: null,
        type: 'point',
        color: '#14b8a6', // teal-500
        icon: <CheckCircle className="h-4 w-4" />,
      });
    }
    if (projectTrack.length > 0) {
      tracks.push({
        id: 'project',
        label: 'Project',
        events: projectTrack.sort((a, b) => {
          if (!a.startDate) return 1;
          if (!b.startDate) return -1;
          return a.startDate.getTime() - b.startDate.getTime();
        }),
        color: '#3b82f6',
      });
    }

    // Track 2: Rental Period
    if (rentalStart && rentalStop) {
      tracks.push({
        id: 'rental',
        label: 'Rental',
        events: [{
          id: 'rental_period',
          label: 'Rental Period',
          startDate: rentalStart,
          endDate: rentalStop,
          type: 'range',
          color: '#22c55e', // green-500
          icon: <Home className="h-4 w-4" />,
        }],
        color: '#22c55e',
      });
    } else if (rentalStart) {
      tracks.push({
        id: 'rental',
        label: 'Rental',
        events: [{
          id: 'rental_start',
          label: 'Rental Start',
          startDate: rentalStart,
          endDate: null,
          type: 'point',
          color: '#22c55e',
          icon: <Home className="h-4 w-4" />,
        }],
        color: '#22c55e',
      });
    }

    // Track 3: Sales Period
    if (salesStart && salesEnd) {
      tracks.push({
        id: 'sales',
        label: 'Sales',
        events: [{
          id: 'sales_period',
          label: 'Sales Period',
          startDate: salesStart,
          endDate: salesEnd,
          type: 'range',
          color: '#a855f7', // purple-500
          icon: <ShoppingCart className="h-4 w-4" />,
        }],
        color: '#a855f7',
      });
    } else if (salesStart) {
      tracks.push({
        id: 'sales',
        label: 'Sales',
        events: [{
          id: 'sales_start',
          label: 'Sales Start',
          startDate: salesStart,
          endDate: null,
          type: 'point',
          color: '#a855f7',
          icon: <ShoppingCart className="h-4 w-4" />,
        }],
        color: '#a855f7',
      });
    }

    return tracks;
  }, [dates]);

  // Calculate timeline bounds - ensure all dates are included
  const timelineBounds = useMemo(() => {
    // Get all dates from all tracks, including both start and end dates
    const allDates: Date[] = [];
    
    timelineTracks.forEach(track => {
      track.events.forEach(event => {
        if (event.startDate) {
          allDates.push(event.startDate);
        }
        if (event.endDate) {
          allDates.push(event.endDate);
        }
      });
    });

    // Also include all raw dates to ensure nothing is missed
    const rawDates = [
      dates.project_start_date,
      dates.project_end_date,
      dates.construction_start_date,
      dates.commissioning_date,
      dates.rental_start_date,
      dates.rental_stop_date,
      dates.sales_start_date,
      dates.sales_end_date,
    ].filter((d): d is string => !!d).map(d => new Date(d));

    const combinedDates = [...allDates, ...rawDates].filter(d => !isNaN(d.getTime()));

    if (combinedDates.length === 0) {
      const today = new Date();
      const future = new Date();
      future.setFullYear(future.getFullYear() + 2);
      return { start: today, end: future };
    }

    const start = new Date(Math.min(...combinedDates.map(d => d.getTime())));
    const end = new Date(Math.max(...combinedDates.map(d => d.getTime())));
    
    // Ensure we have a minimum range
    const minRange = 90 * 24 * 60 * 60 * 1000; // 90 days minimum
    const actualRange = end.getTime() - start.getTime();
    const range = Math.max(actualRange, minRange);
    
    // Add padding (10% on each side)
    const padding = range * 0.1;
    return {
      start: new Date(start.getTime() - padding),
      end: new Date(end.getTime() + padding),
    };
  }, [timelineTracks, dates]);

  const getPosition = (date: Date | null) => {
    if (!date) return 0;
    const totalDuration = timelineBounds.end.getTime() - timelineBounds.start.getTime();
    const position = date.getTime() - timelineBounds.start.getTime();
    return (position / totalDuration) * 100;
  };

  const getWidth = (startDate: Date | null, endDate: Date | null) => {
    if (!startDate || !endDate) return 0;
    const totalDuration = timelineBounds.end.getTime() - timelineBounds.start.getTime();
    const duration = endDate.getTime() - startDate.getTime();
    return (duration / totalDuration) * 100;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const formatDateFull = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="space-y-4">
      {/* Visual Timeline */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-6">
              {/* Timeline Bar - Multi-track layout */}
              <div className="relative bg-gradient-to-b from-gray-50 to-white rounded-lg border border-gray-200 p-4" style={{ minHeight: `${timelineTracks.length * 60 + 40}px` }}>
                {/* Background grid lines */}
                <div className="absolute inset-0 flex pt-8 pb-8">
                  {[0, 25, 50, 75, 100].map((percent) => (
                    <div
                      key={percent}
                      className="absolute border-l border-dashed border-gray-300 h-full"
                      style={{ left: `${percent}%` }}
                    />
                  ))}
                </div>

                {/* Timeline tracks */}
                {timelineTracks.map((track, trackIndex) => {
                  const trackTop = 20 + trackIndex * 60; // 20px top padding, 60px per track
                  return (
                    <div key={track.id} className="relative" style={{ top: `${trackTop}px`, height: '50px' }}>
                      {/* Track label */}
                      <div className="absolute left-0 -ml-20 text-xs font-medium text-gray-600 w-16 text-right pr-2">
                        {track.label}
                      </div>
                      
                      {/* Track line - positioned at bottom for milestones */}
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200 rounded-full" />

                      {/* Track events */}
                      {track.events.map((event) => {
                        if (event.type === 'range' && event.startDate && event.endDate) {
                          let left = getPosition(event.startDate);
                          let width = getWidth(event.startDate, event.endDate);
                          const durationDays = Math.round((event.endDate.getTime() - event.startDate.getTime()) / (1000 * 60 * 60 * 24));
                          
                          // Clamp to ensure bar stays within 0-100% range
                          left = Math.max(0, Math.min(left, 98));
                          const maxRight = left + width;
                          if (maxRight > 100) {
                            width = 100 - left;
                          }
                          width = Math.max(width, 2); // Minimum 2% width for visibility
                          
                          // Position range bars ABOVE the track line
                          return (
                            <div
                              key={event.id}
                              className="absolute bottom-1 h-6 rounded-md opacity-90 hover:opacity-100 transition-all cursor-pointer shadow-md hover:shadow-lg"
                              style={{
                                left: `${left}%`,
                                width: `${width}%`,
                                backgroundColor: event.color,
                                marginBottom: '4px', // Space above the track line
                              }}
                              title={`${event.label}: ${formatDateFull(event.startDate)} - ${formatDateFull(event.endDate)} (${durationDays} days)`}
                            >
                              <div className="flex items-center h-full px-2 text-white text-xs font-semibold">
                                <span className="truncate">{event.label}</span>
                              </div>
                            </div>
                          );
                        } else if (event.startDate) {
                          const left = getPosition(event.startDate);
                          // Clamp milestone position to stay within bounds
                          const clampedLeft = Math.max(0, Math.min(left, 98));
                          
                          // Position milestones ON the track line (centered vertically on the line)
                          return (
                            <div
                              key={event.id}
                              className="absolute bottom-0 transform translate-x-1/2 cursor-pointer group"
                              style={{ left: `${clampedLeft}%` }}
                            >
                              <div
                                className="w-4 h-4 rounded-full border-3 border-white shadow-lg transition-transform group-hover:scale-125 z-10 transform -translate-y-1/2"
                                style={{ backgroundColor: event.color }}
                                title={`${event.label}: ${formatDateFull(event.startDate)}`}
                              />
                              <div className="absolute top-2 left-1/2 transform -translate-x-1/2 whitespace-nowrap text-xs text-gray-700 font-semibold bg-white px-2 py-1 rounded shadow-sm opacity-0 group-hover:opacity-100 transition-opacity z-20">
                                {event.label}
                              </div>
                            </div>
                          );
                        }
                        return null;
                      })}
                    </div>
                  );
                })}

              {/* Timeline axis */}
              <div className="absolute bottom-0 left-0 right-0 h-10 border-t-2 border-gray-300 pt-1">
                <div className="relative h-full">
                  {[0, 25, 50, 75, 100].map((percent) => {
                    const date = new Date(
                      timelineBounds.start.getTime() +
                        (timelineBounds.end.getTime() - timelineBounds.start.getTime()) * (percent / 100)
                    );
                    return (
                      <div
                        key={percent}
                        className="absolute transform -translate-x-1/2"
                        style={{ left: `${percent}%` }}
                      >
                        <div className="w-0.5 h-2 bg-gray-400 mb-1 mx-auto" />
                        <div className="text-xs text-gray-600 font-medium whitespace-nowrap">
                          {formatDate(date)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 text-xs mt-4">
              {timelineTracks.map((track) => (
                <div key={track.id} className="flex items-center gap-2">
                  <div 
                    className={`w-3 h-3 rounded ${track.events.some(e => e.type === 'range') ? 'h-2' : 'rounded-full'}`}
                    style={{ backgroundColor: track.color }}
                  />
                  <span className="text-gray-600">{track.label}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Date Inputs Grid - 3 Column Layout matching image */}
      <div className="grid grid-cols-3 gap-4">
        {/* Left Column - 4 fields */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="project_start_date">
              Project Start Date <span className="text-destructive">*</span>
            </Label>
            <Input
              id="project_start_date"
              type="date"
              value={dates.project_start_date}
              onChange={(e) => handleDateChange('project_start_date', e.target.value)}
              onFocus={handleFocus}
              onMouseDown={handleMouseDown}
              onKeyDown={handleKeyDown}
              className={errors?.project_start_date ? 'border-destructive' : ''}
            />
            {errors?.project_start_date && (
              <p className="text-sm text-destructive">{errors.project_start_date.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="rental_start_date">Rental Start Date</Label>
            <Input
              id="rental_start_date"
              type="date"
              value={dates.rental_start_date}
              onChange={(e) => handleDateChange('rental_start_date', e.target.value)}
              onFocus={handleFocus}
              onMouseDown={handleMouseDown}
              onKeyDown={handleKeyDown}
              disabled={!isProjectStartSet}
              min={dates.project_start_date || undefined}
              className={!isProjectStartSet ? 'opacity-50 cursor-not-allowed' : ''}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="rental_stop_date">Rental Stop Date</Label>
            <Input
              id="rental_stop_date"
              type="date"
              value={dates.rental_stop_date}
              onChange={(e) => handleDateChange('rental_stop_date', e.target.value)}
              onFocus={handleFocus}
              onMouseDown={handleMouseDown}
              onKeyDown={handleKeyDown}
              disabled={!isRentalStartSet}
              min={dates.rental_start_date ? addDays(dates.rental_start_date, 1) : undefined}
              className={errors?.rental_stop_date ? 'border-destructive' : !isRentalStartSet ? 'opacity-50 cursor-not-allowed' : ''}
            />
            {errors?.rental_stop_date && (
              <p className="text-sm text-destructive">{errors.rental_stop_date.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="project_end_date">
              Project End Date <span className="text-destructive">*</span>
            </Label>
            <Input
              id="project_end_date"
              type="date"
              value={dates.project_end_date}
              onChange={(e) => handleDateChange('project_end_date', e.target.value)}
              onFocus={handleFocus}
              onMouseDown={handleMouseDown}
              onKeyDown={handleKeyDown}
              disabled={!isProjectStartSet}
              min={dates.project_start_date || undefined}
              className={errors?.project_end_date ? 'border-destructive' : !isProjectStartSet ? 'opacity-50 cursor-not-allowed' : ''}
            />
            {errors?.project_end_date && (
              <p className="text-sm text-destructive">{errors.project_end_date.message}</p>
            )}
          </div>
        </div>

        {/* Middle Column - 3 fields */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="construction_start_date">Construction/Reconstruction Start</Label>
            <Input
              id="construction_start_date"
              type="date"
              value={dates.construction_start_date}
              onChange={(e) => handleDateChange('construction_start_date', e.target.value)}
              onFocus={handleFocus}
              onMouseDown={handleMouseDown}
              onKeyDown={handleKeyDown}
              disabled={!isProjectStartSet}
              min={dates.project_start_date || undefined}
              className={!isProjectStartSet ? 'opacity-50 cursor-not-allowed' : ''}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sales_start_date">Sales Start Date</Label>
            <Input
              id="sales_start_date"
              type="date"
              value={dates.sales_start_date}
              onChange={(e) => handleDateChange('sales_start_date', e.target.value)}
              onFocus={handleFocus}
              onMouseDown={handleMouseDown}
              onKeyDown={handleKeyDown}
              disabled={!isProjectStartSet}
              min={dates.project_start_date || undefined}
              className={!isProjectStartSet ? 'opacity-50 cursor-not-allowed' : ''}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sales_end_date">Sales End Date</Label>
            <Input
              id="sales_end_date"
              type="date"
              value={dates.sales_end_date}
              onChange={(e) => handleDateChange('sales_end_date', e.target.value)}
              onFocus={handleFocus}
              onMouseDown={handleMouseDown}
              onKeyDown={handleKeyDown}
              disabled={!isSalesStartSet}
              min={dates.sales_start_date ? addDays(dates.sales_start_date, 1) : undefined}
              className={errors?.sales_end_date ? 'border-destructive' : !isSalesStartSet ? 'opacity-50 cursor-not-allowed' : ''}
            />
            {errors?.sales_end_date && (
              <p className="text-sm text-destructive">{errors.sales_end_date.message}</p>
            )}
          </div>
        </div>

        {/* Right Column - 1 field (Commissioning Date) */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="commissioning_date">Commissioning Date</Label>
            <Input
              id="commissioning_date"
              type="date"
              value={dates.commissioning_date}
              onChange={(e) => handleDateChange('commissioning_date', e.target.value)}
              onFocus={handleFocus}
              onMouseDown={handleMouseDown}
              onKeyDown={handleKeyDown}
              disabled={!isProjectStartSet}
              min={dates.project_start_date || undefined}
              className={!isProjectStartSet ? 'opacity-50 cursor-not-allowed' : ''}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
