'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useAnalytics } from '@/components/AnalyticsTracker';
import { ExternalLink, ArrowLeft, Clock } from 'lucide-react';

// This tells Next.js that this page should be dynamically rendered
export const dynamic = 'force-dynamic';

interface ShortenedUrl {
  original: string;
  shortened: string;
  clicks: number;
  created: Date;
}

export default function RedirectPage({ params }: { params: Promise<{ shortCode: string }> }) {
  const { shortCode } = use(params);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [countdown, setCountdown] = useState(5);
  const analytics = useAnalytics();

  useEffect(() => {
    const loadUrlMapping = () => {
      // Get the URL mappings from localStorage
      const saved = localStorage.getItem('url-shortener-history');
      if (saved) {
        try {
          const history: ShortenedUrl[] = JSON.parse(saved);
          
          // Find the matching URL by short code
          const match = history.find(item => 
            item.shortened.includes(shortCode)
          );
          
          if (match) {
            setOriginalUrl(match.original);
            
            // Track URL click
            try {
              analytics.trackUrlClick(shortCode, match.original);
            } catch (error) {
              console.warn('Analytics tracking failed:', error);
            }
            
            // Update click count
            const updatedHistory = history.map(item => 
              item.shortened === match.shortened 
                ? { ...item, clicks: item.clicks + 1 }
                : item
            );
            localStorage.setItem('url-shortener-history', JSON.stringify(updatedHistory));
          }
        } catch (error) {
          console.error('Error parsing URL history:', error);
        }
      }
      
      setIsLoading(false);
    };
    
    loadUrlMapping();
  }, [shortCode, analytics]);

  useEffect(() => {
    if (originalUrl && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      
      return () => clearTimeout(timer);
    } else if (originalUrl && countdown === 0) {
      window.location.href = originalUrl;
    }
  }, [originalUrl, countdown]);

  const handleRedirectNow = () => {
    if (originalUrl) {
      window.location.href = originalUrl;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full mx-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-center text-gray-600">Looking up your link...</p>
        </div>
      </div>
    );
  }

  if (!originalUrl) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full mx-4 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ExternalLink className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Link Not Found</h1>
          <p className="text-gray-600 mb-6">
            The shortened link you&apos;re looking for doesn&apos;t exist or has expired.
          </p>
          <Link 
            href="/tools/url-shortener"
            className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Create New Short Link</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full mx-4 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <ExternalLink className="w-8 h-8 text-green-600" />
        </div>
        
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Redirecting...</h1>
        
        <p className="text-gray-600 mb-6">
          You&apos;re being redirected to:
        </p>
        
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-700 break-all font-mono">
            {originalUrl}
          </p>
        </div>
        
        <div className="flex items-center justify-center space-x-2 mb-6">
          <Clock className="w-5 h-5 text-blue-600" />
          <span className="text-lg font-semibold text-blue-600">
            {countdown} second{countdown !== 1 ? 's' : ''}
          </span>
        </div>
        
        <div className="space-y-3">
          <button
            onClick={handleRedirectNow}
            className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
          >
            Continue Now
          </button>
          
          <Link 
            href="/tools/url-shortener"
            className="block w-full bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Back to URL Shortener
          </Link>
        </div>
        
        <p className="text-xs text-gray-500 mt-4">
          If you&apos;re not redirected automatically, click &quot;Continue Now&quot;
        </p>
      </div>
    </div>
  );
}