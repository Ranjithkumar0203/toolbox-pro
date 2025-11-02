// Analytics storage and calculation utilities
export interface VisitorData {
  timestamp: number;
  page: string;
  tool?: string;
  action?: string;
  userAgent?: string;
  referrer?: string;
  uniqueId: string;
}

export interface AnalyticsData {
  visitors: VisitorData[];
  urlClicks: Array<{
    shortCode: string;
    originalUrl: string;
    timestamp: number;
    uniqueId: string;
  }>;
  toolUsage: Array<{
    tool: string;
    action: string;
    timestamp: number;
    uniqueId: string;
  }>;
}

// Revenue calculation based on typical monetization rates
const REVENUE_RATES = {
  DISPLAY_ADS_CPM: 2.5, // $2.50 per 1000 views (typical for tools/utilities)
  AFFILIATE_CONVERSION: 0.02, // 2% conversion rate
  PREMIUM_UPGRADE: 0.005, // 0.5% premium conversion
};

export class AnalyticsManager {
  private static STORAGE_KEY = 'toolbox_analytics';
  private static VISITOR_KEY = 'toolbox_visitor_id';

  static getVisitorId(): string {
    if (typeof window === 'undefined') return 'server';
    
    let visitorId = localStorage.getItem(this.VISITOR_KEY);
    if (!visitorId) {
      visitorId = this.generateUniqueId();
      localStorage.setItem(this.VISITOR_KEY, visitorId);
    }
    return visitorId;
  }

  static generateUniqueId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  static trackVisitor(page: string, tool?: string, action?: string) {
    if (typeof window === 'undefined') return;

    const data = this.getAnalyticsData();
    const visitorData: VisitorData = {
      timestamp: Date.now(),
      page,
      tool,
      action,
      userAgent: navigator.userAgent,
      referrer: document.referrer,
      uniqueId: this.getVisitorId(),
    };

    data.visitors.push(visitorData);
    
    // Keep only last 30 days of data to avoid storage bloat
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
    data.visitors = data.visitors.filter(v => v.timestamp > thirtyDaysAgo);
    
    this.saveAnalyticsData(data);
  }

  static trackUrlClick(shortCode: string, originalUrl: string) {
    if (typeof window === 'undefined') return;

    const data = this.getAnalyticsData();
    data.urlClicks.push({
      shortCode,
      originalUrl,
      timestamp: Date.now(),
      uniqueId: this.getVisitorId(),
    });

    // Keep only last 30 days
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
    data.urlClicks = data.urlClicks.filter(c => c.timestamp > thirtyDaysAgo);
    
    this.saveAnalyticsData(data);
  }

  static trackToolUsage(tool: string, action: string) {
    if (typeof window === 'undefined') return;

    const data = this.getAnalyticsData();
    data.toolUsage.push({
      tool,
      action,
      timestamp: Date.now(),
      uniqueId: this.getVisitorId(),
    });

    // Keep only last 30 days
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
    data.toolUsage = data.toolUsage.filter(u => u.timestamp > thirtyDaysAgo);
    
    this.saveAnalyticsData(data);
  }

  static getAnalyticsData(): AnalyticsData {
    if (typeof window === 'undefined') {
      return { visitors: [], urlClicks: [], toolUsage: [] };
    }

    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : { visitors: [], urlClicks: [], toolUsage: [] };
    } catch {
      return { visitors: [], urlClicks: [], toolUsage: [] };
    }
  }

  static saveAnalyticsData(data: AnalyticsData) {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.warn('Failed to save analytics data:', error);
    }
  }

  static getWeeklyReport(weekOffset = 0) {
    const data = this.getAnalyticsData();
    const now = new Date();
    
    // Calculate week boundaries (Sunday to Saturday)
    const currentSunday = new Date(now);
    currentSunday.setDate(now.getDate() - now.getDay() - (weekOffset * 7));
    currentSunday.setHours(0, 0, 0, 0);
    
    const weekEnd = new Date(currentSunday);
    weekEnd.setDate(currentSunday.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const weekStart = currentSunday.getTime();
    const weekEndTime = weekEnd.getTime();

    // Filter data for the week
    const weekVisitors = data.visitors.filter(v => 
      v.timestamp >= weekStart && v.timestamp <= weekEndTime
    );
    
    const weekUrlClicks = data.urlClicks.filter(c => 
      c.timestamp >= weekStart && c.timestamp <= weekEndTime
    );
    
    const weekToolUsage = data.toolUsage.filter(u => 
      u.timestamp >= weekStart && u.timestamp <= weekEndTime
    );

    // Calculate metrics
    const totalVisitors = weekVisitors.length;
    const uniqueVisitors = new Set(weekVisitors.map(v => v.uniqueId)).size;
    const urlShortenerClicks = weekUrlClicks.length;
    
    // Count tool usage
    const toolCounts: Record<string, number> = {};
    weekVisitors.forEach(v => {
      if (v.tool) {
        toolCounts[v.tool] = (toolCounts[v.tool] || 0) + 1;
      }
    });

    const topTools = Object.entries(toolCounts)
      .map(([name, visits]) => ({ name, visits }))
      .sort((a, b) => b.visits - a.visits)
      .slice(0, 5);

    // Count specific tool actions
    const qrCodesGenerated = weekToolUsage.filter(u => 
      u.tool === 'qr-generator' && u.action === 'generate'
    ).length;
    
    const passwordsGenerated = weekToolUsage.filter(u => 
      u.tool === 'password-generator' && u.action === 'generate'
    ).length;

    // Calculate estimated revenue
    const revenuePerThousandViews = REVENUE_RATES.DISPLAY_ADS_CPM;
    const estimatedRevenue = (totalVisitors / 1000) * revenuePerThousandViews;

    return {
      weekStart: currentSunday.toLocaleDateString(),
      weekEnd: weekEnd.toLocaleDateString(),
      totalVisitors,
      uniqueVisitors,
      topTools,
      urlShortenerClicks,
      qrCodesGenerated,
      passwordsGenerated,
      estimatedRevenue,
      revenuePerThousandViews,
    };
  }
}