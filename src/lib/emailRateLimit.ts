// Email rate limiting utilities
export interface EmailLimits {
  testEmailsToday: number;
  lastTestEmailTime: number;
  lastWeeklyReportTime: number;
  dailyResetTime: number;
}

export class EmailRateLimiter {
  private static STORAGE_KEY = 'toolbox_email_limits';
  private static MAX_TEST_EMAILS_PER_DAY = 4;
  private static TEST_EMAIL_INTERVAL = 6 * 60 * 60 * 1000; // 6 hours in milliseconds
  private static WEEKLY_REPORT_INTERVAL = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

  static getEmailLimits(): EmailLimits {
    if (typeof window === 'undefined') {
      return {
        testEmailsToday: 0,
        lastTestEmailTime: 0,
        lastWeeklyReportTime: 0,
        dailyResetTime: this.getTodayResetTime(),
      };
    }

    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      const limits = stored ? JSON.parse(stored) : {
        testEmailsToday: 0,
        lastTestEmailTime: 0,
        lastWeeklyReportTime: 0,
        dailyResetTime: this.getTodayResetTime(),
      };

      // Reset daily counter if it's a new day
      const now = Date.now();
      if (now > limits.dailyResetTime) {
        limits.testEmailsToday = 0;
        limits.dailyResetTime = this.getTomorrowResetTime();
        this.saveEmailLimits(limits);
      }

      return limits;
    } catch {
      return {
        testEmailsToday: 0,
        lastTestEmailTime: 0,
        lastWeeklyReportTime: 0,
        dailyResetTime: this.getTodayResetTime(),
      };
    }
  }

  static saveEmailLimits(limits: EmailLimits) {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(limits));
    } catch (error) {
      console.warn('Failed to save email limits:', error);
    }
  }

  static canSendTestEmail(): { allowed: boolean; reason?: string; waitTime?: number } {
    const limits = this.getEmailLimits();
    const now = Date.now();

    // Check daily limit
    if (limits.testEmailsToday >= this.MAX_TEST_EMAILS_PER_DAY) {
      const resetTime = limits.dailyResetTime;
      const waitTime = resetTime - now;
      return {
        allowed: false,
        reason: `Daily test email limit reached (${this.MAX_TEST_EMAILS_PER_DAY}/day)`,
        waitTime
      };
    }

    // Check interval between test emails
    const timeSinceLastTest = now - limits.lastTestEmailTime;
    if (limits.lastTestEmailTime > 0 && timeSinceLastTest < this.TEST_EMAIL_INTERVAL) {
      const waitTime = this.TEST_EMAIL_INTERVAL - timeSinceLastTest;
      return {
        allowed: false,
        reason: 'Must wait 6 hours between test emails',
        waitTime
      };
    }

    return { allowed: true };
  }

  static canSendWeeklyReport(): { allowed: boolean; reason?: string; waitTime?: number } {
    const limits = this.getEmailLimits();
    const now = Date.now();

    // Check weekly interval
    const timeSinceLastWeekly = now - limits.lastWeeklyReportTime;
    if (limits.lastWeeklyReportTime > 0 && timeSinceLastWeekly < this.WEEKLY_REPORT_INTERVAL) {
      const waitTime = this.WEEKLY_REPORT_INTERVAL - timeSinceLastWeekly;
      return {
        allowed: false,
        reason: 'Weekly reports can only be sent once per week',
        waitTime
      };
    }

    return { allowed: true };
  }

  static recordTestEmailSent() {
    const limits = this.getEmailLimits();
    limits.testEmailsToday += 1;
    limits.lastTestEmailTime = Date.now();
    this.saveEmailLimits(limits);
  }

  static recordWeeklyReportSent() {
    const limits = this.getEmailLimits();
    limits.lastWeeklyReportTime = Date.now();
    this.saveEmailLimits(limits);
  }

  static formatWaitTime(milliseconds: number): string {
    const hours = Math.floor(milliseconds / (60 * 60 * 1000));
    const minutes = Math.floor((milliseconds % (60 * 60 * 1000)) / (60 * 1000));
    
    if (hours > 24) {
      const days = Math.floor(hours / 24);
      const remainingHours = hours % 24;
      return `${days}d ${remainingHours}h`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  }

  static getStatus(): {
    testEmailsRemaining: number;
    nextTestEmailAvailable: string;
    nextWeeklyReportAvailable: string;
  } {
    const limits = this.getEmailLimits();
    const now = Date.now();

    const testEmailsRemaining = Math.max(0, this.MAX_TEST_EMAILS_PER_DAY - limits.testEmailsToday);
    
    const nextTestTime = Math.max(
      limits.lastTestEmailTime + this.TEST_EMAIL_INTERVAL,
      now
    );
    const nextTestEmailAvailable = nextTestTime > now 
      ? this.formatWaitTime(nextTestTime - now)
      : 'Now';

    const nextWeeklyTime = limits.lastWeeklyReportTime + this.WEEKLY_REPORT_INTERVAL;
    const nextWeeklyReportAvailable = nextWeeklyTime > now 
      ? this.formatWaitTime(nextWeeklyTime - now)
      : 'Now';

    return {
      testEmailsRemaining,
      nextTestEmailAvailable,
      nextWeeklyReportAvailable,
    };
  }

  private static getTodayResetTime(): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today.getTime();
  }

  private static getTomorrowResetTime(): number {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    return tomorrow.getTime();
  }
}