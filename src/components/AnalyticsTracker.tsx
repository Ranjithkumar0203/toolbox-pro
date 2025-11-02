'use client';

import { useEffect } from 'react';
import { AnalyticsManager } from '@/lib/analytics';

interface AnalyticsTrackerProps {
  page: string;
  tool?: string;
  action?: string;
}

export function AnalyticsTracker({ page, tool, action }: AnalyticsTrackerProps) {
  useEffect(() => {
    // Track page visit
    AnalyticsManager.trackVisitor(page, tool, action);
  }, [page, tool, action]);

  return null; // This component doesn't render anything
}

export function useAnalytics() {
  return {
    trackVisitor: (page: string, tool?: string, action?: string) => 
      AnalyticsManager.trackVisitor(page, tool, action),
    trackUrlClick: (shortCode: string, originalUrl: string) => 
      AnalyticsManager.trackUrlClick(shortCode, originalUrl),
    trackToolUsage: (tool: string, action: string) => 
      AnalyticsManager.trackToolUsage(tool, action),
    getWeeklyReport: (weekOffset?: number) => 
      AnalyticsManager.getWeeklyReport(weekOffset),
  };
}