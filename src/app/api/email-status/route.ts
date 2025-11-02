import { NextResponse } from 'next/server';
import { EmailRateLimiter } from '@/lib/emailRateLimit';

export async function GET() {
  try {
    const status = EmailRateLimiter.getStatus();
    const testEmailCheck = EmailRateLimiter.canSendTestEmail();
    const weeklyReportCheck = EmailRateLimiter.canSendWeeklyReport();
    
    return NextResponse.json({
      success: true,
      status: {
        ...status,
        canSendTestEmail: testEmailCheck.allowed,
        canSendWeeklyReport: weeklyReportCheck.allowed,
        testEmailBlockReason: testEmailCheck.reason,
        weeklyReportBlockReason: weeklyReportCheck.reason,
      }
    });
  } catch (error) {
    console.error('Email status API error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}