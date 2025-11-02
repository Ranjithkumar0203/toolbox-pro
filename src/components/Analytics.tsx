'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

// Extend Window interface for gtag
declare global {
  interface Window {
    gtag: (command: string, targetId: string, config?: Record<string, unknown>) => void;
  }
}

// Google Analytics tracking function
export const trackEvent = (action: string, category: string, label?: string, value?: number) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
    });
  }
};

// Track page views
export function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('config', 'G-XXXXXXXXXX', {
        page_path: pathname,
      });
    }
  }, [pathname]);

  return null;
}

// Tool usage tracking hooks
export const useToolTracking = (toolName: string) => {
  const trackToolUsage = (action: string, label?: string) => {
    trackEvent(action, 'Tool Usage', `${toolName} - ${label || action}`);
  };

  const trackToolStart = () => {
    trackToolUsage('tool_started');
  };

  const trackToolComplete = () => {
    trackToolUsage('tool_completed');
  };

  const trackToolShare = () => {
    trackToolUsage('tool_shared');
  };

  const trackToolCopy = () => {
    trackToolUsage('tool_copied');
  };

  return {
    trackToolUsage,
    trackToolStart,
    trackToolComplete,
    trackToolShare,
    trackToolCopy,
  };
};

// Traffic source tracking hook
export const useTrafficSourceTracking = () => {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const source = document.referrer;
      const urlParams = new URLSearchParams(window.location.search);
      const utmSource = urlParams.get('utm_source');
      const utmMedium = urlParams.get('utm_medium');
      const utmCampaign = urlParams.get('utm_campaign');

      if (utmSource || source) {
        trackEvent('traffic_source', 'Acquisition', utmSource || source);
      }

      if (utmMedium) {
        trackEvent('traffic_medium', 'Acquisition', utmMedium);
      }

      if (utmCampaign) {
        trackEvent('traffic_campaign', 'Acquisition', utmCampaign);
      }
    }
  }, []);
};