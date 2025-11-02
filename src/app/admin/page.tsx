'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { AnalyticsTracker } from '@/components/AnalyticsTracker';
import { AnalyticsManager } from '@/lib/analytics';
import { TrendingUp, Users, MousePointer, QrCode, Lock, Palette, ExternalLink } from 'lucide-react';

interface WeeklyReportData {
  weekStart: string;
  weekEnd: string;
  totalVisitors: number;
  uniqueVisitors: number;
  topTools: Array<{ name: string; visits: number }>;
  urlShortenerClicks: number;
  qrCodesGenerated: number;
  passwordsGenerated: number;
  estimatedRevenue: number;
  revenuePerThousandViews: number;
}

function AdminNotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-400 mb-4">404</h1>
        <p className="text-gray-600 mb-6">Page not found</p>
        <Link 
          href="/" 
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [weeklyReport, setWeeklyReport] = useState<WeeklyReportData | null>(null);
  const [monthlyReport, setMonthlyReport] = useState<WeeklyReportData | null>(null);
  const [isAdminEnabled] = useState(() => 
    typeof window !== 'undefined' && 
    localStorage.getItem('toolbox_admin_enabled') === 'true'
  );
  const [loading, setLoading] = useState(() => 
    typeof window !== 'undefined' && 
    localStorage.getItem('toolbox_admin_enabled') === 'true'
  );

  useEffect(() => {
    if (!isAdminEnabled) {
      return;
    }

    let isMounted = true;
    
    // Load analytics data
    const loadData = async () => {
      try {
        // Get current week data
        const weekReport = AnalyticsManager.getWeeklyReport(0);
        
        // Get monthly data (last 4 weeks)
        const monthlyData = {
          weekStart: AnalyticsManager.getWeeklyReport(3).weekStart,
          weekEnd: weekReport.weekEnd,
          totalVisitors: 0,
          uniqueVisitors: 0,
          topTools: [] as Array<{ name: string; visits: number }>,
          urlShortenerClicks: 0,
          qrCodesGenerated: 0,
          passwordsGenerated: 0,
          estimatedRevenue: 0,
          revenuePerThousandViews: 2.5,
        };

        // Aggregate 4 weeks of data for monthly report
        const toolCounts: Record<string, number> = {};
        for (let i = 0; i < 4; i++) {
          const weekData = AnalyticsManager.getWeeklyReport(i);
          monthlyData.totalVisitors += weekData.totalVisitors;
          monthlyData.uniqueVisitors += weekData.uniqueVisitors;
          monthlyData.urlShortenerClicks += weekData.urlShortenerClicks;
          monthlyData.qrCodesGenerated += weekData.qrCodesGenerated;
          monthlyData.passwordsGenerated += weekData.passwordsGenerated;
          monthlyData.estimatedRevenue += weekData.estimatedRevenue;

          // Aggregate tool usage
          weekData.topTools.forEach(tool => {
            toolCounts[tool.name] = (toolCounts[tool.name] || 0) + tool.visits;
          });
        }

        // Get top 5 tools for the month
        monthlyData.topTools = Object.entries(toolCounts)
          .map(([name, visits]) => ({ name, visits }))
          .sort((a, b) => b.visits - a.visits)
          .slice(0, 5);

        if (isMounted) {
          setWeeklyReport(weekReport);
          setMonthlyReport(monthlyData);
          setLoading(false);
        }
      } catch (error) {
        console.error('Failed to load analytics:', error);
        if (isMounted) {
          setWeeklyReport({
            weekStart: new Date().toLocaleDateString(),
            weekEnd: new Date().toLocaleDateString(),
            totalVisitors: 0,
            uniqueVisitors: 0,
            topTools: [],
            urlShortenerClicks: 0,
            qrCodesGenerated: 0,
            passwordsGenerated: 0,
            estimatedRevenue: 0,
            revenuePerThousandViews: 2.5,
          });
          setMonthlyReport({
            weekStart: new Date().toLocaleDateString(),
            weekEnd: new Date().toLocaleDateString(),
            totalVisitors: 0,
            uniqueVisitors: 0,
            topTools: [],
            urlShortenerClicks: 0,
            qrCodesGenerated: 0,
            passwordsGenerated: 0,
            estimatedRevenue: 0,
            revenuePerThousandViews: 2.5,
          });
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [isAdminEnabled]);

  // Return 404 if admin is not enabled
  if (!isAdminEnabled) {
    return <AdminNotFound />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <AnalyticsTracker page="admin" />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">📊 Admin Dashboard</h1>
          <p className="text-gray-600">Monitor your ToolBox Pro performance and revenue</p>
        </div>

        {/* Revenue Highlight */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Weekly Revenue */}
          {weeklyReport && (
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl shadow-lg p-6 text-white">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <TrendingUp />
                This Week
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-3xl font-bold">{weeklyReport.totalVisitors.toLocaleString()}</div>
                  <div className="text-blue-100">Total Visitors</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold">${weeklyReport.estimatedRevenue.toFixed(2)}</div>
                  <div className="text-blue-100">Revenue</div>
                </div>
              </div>
            </div>
          )}

          {/* Monthly Revenue */}
          {monthlyReport && (
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl shadow-lg p-6 text-white">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <TrendingUp />
                This Month (4 weeks)
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-3xl font-bold">{monthlyReport.totalVisitors.toLocaleString()}</div>
                  <div className="text-green-100">Total Visitors</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold">${monthlyReport.estimatedRevenue.toFixed(2)}</div>
                  <div className="text-green-100">Revenue</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Analytics Grid */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">📊 Detailed Analytics</h2>
          
          {/* Weekly Stats */}
          {weeklyReport && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">This Week ({weeklyReport.weekStart} - {weeklyReport.weekEnd})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <Users className="text-blue-600" size={24} />
                    <span className="text-sm text-gray-500">Total</span>
                  </div>
                  <div className="text-3xl font-bold text-gray-900">{weeklyReport.totalVisitors.toLocaleString()}</div>
                  <div className="text-gray-600">Visitors</div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <Users className="text-purple-600" size={24} />
                    <span className="text-sm text-gray-500">Unique</span>
                  </div>
                  <div className="text-3xl font-bold text-gray-900">{weeklyReport.uniqueVisitors.toLocaleString()}</div>
                  <div className="text-gray-600">Unique Visitors</div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <MousePointer className="text-orange-600" size={24} />
                    <span className="text-sm text-gray-500">URL Clicks</span>
                  </div>
                  <div className="text-3xl font-bold text-gray-900">{weeklyReport.urlShortenerClicks.toLocaleString()}</div>
                  <div className="text-gray-600">Link Clicks</div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <QrCode className="text-indigo-600" size={24} />
                    <span className="text-sm text-gray-500">Generated</span>
                  </div>
                  <div className="text-3xl font-bold text-gray-900">{weeklyReport.qrCodesGenerated.toLocaleString()}</div>
                  <div className="text-gray-600">QR Codes</div>
                </div>
              </div>
            </div>
          )}

          {/* Monthly Stats */}
          {monthlyReport && (
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">This Month ({monthlyReport.weekStart} - {monthlyReport.weekEnd})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
                  <div className="flex items-center justify-between mb-4">
                    <Users className="text-green-600" size={24} />
                    <span className="text-sm text-gray-500">Total</span>
                  </div>
                  <div className="text-3xl font-bold text-gray-900">{monthlyReport.totalVisitors.toLocaleString()}</div>
                  <div className="text-gray-600">Visitors</div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-emerald-500">
                  <div className="flex items-center justify-between mb-4">
                    <Users className="text-emerald-600" size={24} />
                    <span className="text-sm text-gray-500">Unique</span>
                  </div>
                  <div className="text-3xl font-bold text-gray-900">{monthlyReport.uniqueVisitors.toLocaleString()}</div>
                  <div className="text-gray-600">Unique Visitors</div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-teal-500">
                  <div className="flex items-center justify-between mb-4">
                    <MousePointer className="text-teal-600" size={24} />
                    <span className="text-sm text-gray-500">URL Clicks</span>
                  </div>
                  <div className="text-3xl font-bold text-gray-900">{monthlyReport.urlShortenerClicks.toLocaleString()}</div>
                  <div className="text-gray-600">Link Clicks</div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-cyan-500">
                  <div className="flex items-center justify-between mb-4">
                    <QrCode className="text-cyan-600" size={24} />
                    <span className="text-sm text-gray-500">Generated</span>
                  </div>
                  <div className="text-3xl font-bold text-gray-900">{monthlyReport.qrCodesGenerated.toLocaleString()}</div>
                  <div className="text-gray-600">QR Codes</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Most Used Tools This Month */}
        {monthlyReport && monthlyReport.topTools.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">🔥 Most Used Tools This Month</h2>
            <div className="space-y-4">
              {monthlyReport.topTools.map((tool: { name: string; visits: number }, index: number) => {
                const getToolIcon = (toolName: string) => {
                  if (toolName.includes('url')) return <ExternalLink className="text-blue-600" size={20} />;
                  if (toolName.includes('qr')) return <QrCode className="text-purple-600" size={20} />;
                  if (toolName.includes('password')) return <Lock className="text-green-600" size={20} />;
                  if (toolName.includes('color')) return <Palette className="text-pink-600" size={20} />;
                  return <TrendingUp className="text-gray-600" size={20} />;
                };

                const percentage = ((tool.visits / monthlyReport.totalVisitors) * 100).toFixed(1);

                return (
                  <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                    {getToolIcon(tool.name)}
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 capitalize">{tool.name.replace('-', ' ')}</div>
                      <div className="text-sm text-gray-600">{tool.visits.toLocaleString()} visits ({percentage}%)</div>
                    </div>
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full" 
                        style={{ width: `${Math.min(parseFloat(percentage), 100)}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}