import { NextResponse } from 'next/server';
import { sendWeeklyReport } from '@/lib/email';
import { EmailRateLimiter } from '@/lib/emailRateLimit';

export async function GET() {
  try {
    console.log('🚀 Testing email system...');
    
    // Check rate limiting for test emails
    const rateLimitCheck = EmailRateLimiter.canSendTestEmail();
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
    
    // Create some mock analytics data for testing
    const mockReportData = {
      weekStart: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      weekEnd: new Date().toLocaleDateString(),
      totalVisitors: 1247,
      uniqueVisitors: 892,
      topTools: [
        { name: 'url-shortener', visits: 456 },
        { name: 'qr-generator', visits: 312 },
        { name: 'password-generator', visits: 234 },
        { name: 'color-palette', visits: 189 },
        { name: 'text-tools', visits: 56 }
      ],
      urlShortenerClicks: 78,
      qrCodesGenerated: 45,
      passwordsGenerated: 123,
      estimatedRevenue: 3.12,
      revenuePerThousandViews: 2.5,
    };

    // Send test email
    const result = await sendWeeklyReport(mockReportData, 'ranjith.kumar03@gmail.com');
    
    if (result.success) {
      // Record that test email was sent
      EmailRateLimiter.recordTestEmailSent();
      
      return NextResponse.json({ 
        success: true, 
        message: '✅ Test email sent successfully to ranjith.kumar03@gmail.com!',
        messageId: result.messageId,
        reportData: mockReportData
      });
    } else {
      return NextResponse.json({ 
        error: '❌ Failed to send test email',
        details: result.error 
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Test email API error:', error);
    return NextResponse.json({ 
      error: '❌ Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}