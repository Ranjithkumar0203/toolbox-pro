import nodemailer from 'nodemailer';

// Email configuration - you'll need to set these environment variables
const transporter = nodemailer.createTransport({
  service: 'gmail', // You can use other services like SendGrid, Mailgun, etc.
  auth: {
    user: process.env.EMAIL_USER, // Your email
    pass: process.env.EMAIL_PASS, // Your app password
  },
});

export interface WeeklyReport {
  weekStart: string;
  weekEnd: string;
  totalVisitors: number;
  uniqueVisitors: number;
  topTools: Array<{
    name: string;
    visits: number;
  }>;
  urlShortenerClicks: number;
  qrCodesGenerated: number;
  passwordsGenerated: number;
  estimatedRevenue: number;
  revenuePerThousandViews: number;
}

export async function sendWeeklyReport(report: WeeklyReport, recipientEmail: string) {
  // Check if email credentials are configured
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return { 
      success: false, 
      error: 'Email credentials not configured. Please set EMAIL_USER and EMAIL_PASS in .env.local file.' 
    };
  }

  if (process.env.EMAIL_PASS === 'your-gmail-app-password-here') {
    return { 
      success: false, 
      error: 'Please replace EMAIL_PASS with your actual Gmail App Password in .env.local file.' 
    };
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
        .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
        .content { padding: 30px; }
        .metric-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin: 20px 0; }
        .metric-card { background: #f8fafc; padding: 20px; border-radius: 8px; text-align: center; border-left: 4px solid #667eea; }
        .metric-value { font-size: 2em; font-weight: bold; color: #667eea; margin-bottom: 5px; }
        .metric-label { color: #64748b; font-size: 0.9em; }
        .revenue-highlight { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0; }
        .revenue-amount { font-size: 2.5em; font-weight: bold; margin-bottom: 10px; }
        .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .table th, .table td { padding: 12px; text-align: left; border-bottom: 1px solid #e2e8f0; }
        .table th { background: #f1f5f9; font-weight: bold; }
        .footer { background: #f8fafc; padding: 20px; text-align: center; color: #64748b; font-size: 0.9em; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📊 ToolBox Pro - Weekly Report</h1>
          <p>${report.weekStart} to ${report.weekEnd}</p>
        </div>
        
        <div class="content">
          <div class="revenue-highlight">
            <div class="revenue-amount">$${report.estimatedRevenue.toFixed(2)}</div>
            <div>Estimated Weekly Revenue</div>
            <small>Based on ${report.totalVisitors} visitors @ $${report.revenuePerThousandViews}/1000 views</small>
          </div>
          
          <div class="metric-grid">
            <div class="metric-card">
              <div class="metric-value">${report.totalVisitors.toLocaleString()}</div>
              <div class="metric-label">Total Visitors</div>
            </div>
            <div class="metric-card">
              <div class="metric-value">${report.uniqueVisitors.toLocaleString()}</div>
              <div class="metric-label">Unique Visitors</div>
            </div>
            <div class="metric-card">
              <div class="metric-value">${report.urlShortenerClicks.toLocaleString()}</div>
              <div class="metric-label">URL Clicks</div>
            </div>
            <div class="metric-card">
              <div class="metric-value">${report.qrCodesGenerated.toLocaleString()}</div>
              <div class="metric-label">QR Codes Generated</div>
            </div>
          </div>
          
          <h3>🔥 Top Performing Tools</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Tool</th>
                <th>Visits</th>
                <th>% of Total</th>
              </tr>
            </thead>
            <tbody>
              ${report.topTools.map(tool => `
                <tr>
                  <td>${tool.name}</td>
                  <td>${tool.visits.toLocaleString()}</td>
                  <td>${((tool.visits / report.totalVisitors) * 100).toFixed(1)}%</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          
          <div style="background: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <strong>💡 Growth Tip:</strong> Focus on promoting your top-performing tools on social media and SEO optimization to increase revenue!
          </div>
        </div>
        
        <div class="footer">
          <p>ToolBox Pro Analytics • Generated automatically every Sunday</p>
          <p>Visit your dashboard: <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}">ToolBox Pro</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: recipientEmail,
    subject: `📊 ToolBox Pro Weekly Report - $${report.estimatedRevenue.toFixed(2)} Revenue`,
    html: htmlContent,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Weekly report sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending weekly report:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export async function testEmailConnection() {
  try {
    await transporter.verify();
    return { success: true, message: 'Email configuration is valid' };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}