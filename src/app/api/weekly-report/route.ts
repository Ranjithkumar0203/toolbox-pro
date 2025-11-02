import { NextResponse } from 'next/server';
import { sendWeeklyReport } from '@/lib/email';
import { AnalyticsManager } from '@/lib/analytics';
import { EmailRateLimiter } from '@/lib/emailRateLimit';

export async function POST(request: Request) {
  try {
    const { email, weekOffset = 0 } = await request.json();
    
    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Check rate limiting for weekly reports
    const rateLimitCheck = EmailRateLimiter.canSendWeeklyReport();
    if (!rateLimitCheck.allowed) {
      const waitTime = rateLimitCheck.waitTime 
        ? EmailRateLimiter.formatWaitTime(rateLimitCheck.waitTime)
        : '';
      return NextResponse.json({ 
        error: rateLimitCheck.reason,
        waitTime,
        rateLimit: true
      }, { status: 429 });
    }

    // Get weekly report data
    const reportData = AnalyticsManager.getWeeklyReport(weekOffset);
    
    // Send email
    const result = await sendWeeklyReport(reportData, email);
    
    if (result.success) {
      // Record that weekly report was sent
      EmailRateLimiter.recordWeeklyReportSent();
      
      return NextResponse.json({ 
        success: true, 
        message: 'Weekly report sent successfully',
        messageId: result.messageId,
        reportData
      });
    } else {
      return NextResponse.json({ 
        error: 'Failed to send email',
        details: result.error 
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Weekly report API error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function GET() {
  try {
    // Return current week's analytics without sending email
    const reportData = AnalyticsManager.getWeeklyReport();
    
    return NextResponse.json({
      success: true,
      reportData,
      message: 'Analytics data retrieved successfully'
    });
  } catch (error) {
    console.error('Analytics API error:', error);
    return NextResponse.json({ 
      error: 'Failed to retrieve analytics',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}