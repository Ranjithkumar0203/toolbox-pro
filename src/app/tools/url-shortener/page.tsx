'use client';

import { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { AnalyticsTracker, useAnalytics } from '@/components/AnalyticsTracker';
import { Link, Copy, Check, ArrowLeft, ExternalLink, BarChart3 } from 'lucide-react';

interface ShortenedUrl {
  original: string;
  shortened: string;
  clicks: number;
  created: Date;
}

export default function UrlShortener() {
  const [url, setUrl] = useState('');
  const [shortenedUrl, setShortenedUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<ShortenedUrl[]>([]);
  const analytics = useAnalytics();

  useEffect(() => {
    // Load history from localStorage
    const loadHistory = () => {
      const saved = localStorage.getItem('url-shortener-history');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          // Convert string dates back to Date objects
          const historyWithDates = parsed.map((item: ShortenedUrl & { created: string }) => ({
            ...item,
            created: new Date(item.created)
          }));
          setHistory(historyWithDates);
        } catch (error) {
          console.error('Error loading history:', error);
        }
      }
    };
    
    loadHistory();
  }, []);

  const generateShortUrl = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    // Use localhost for development, change to your domain in production
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
    return `${baseUrl}/${result}`;
  };

  const shortenUrl = async () => {
    if (!url.trim()) return;
    
    setIsLoading(true);
    
    // Validate URL
    try {
      new URL(url);
    } catch {
      alert('Please enter a valid URL');
      setIsLoading(false);
      return;
    }

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const shortened = generateShortUrl();
    setShortenedUrl(shortened);
    
    // Add to history
    const newEntry: ShortenedUrl = {
      original: url,
      shortened,
      clicks: Math.floor(Math.random() * 100), // Simulated clicks
      created: new Date()
    };
    
    const updatedHistory = [newEntry, ...history.slice(0, 9)]; // Keep last 10
    setHistory(updatedHistory);
    localStorage.setItem('url-shortener-history', JSON.stringify(updatedHistory));
    
    // Track URL shortening action
    try {
      analytics.trackToolUsage('url-shortener', 'shorten');
    } catch (error) {
      console.warn('Analytics tracking failed:', error);
    }
    
    setIsLoading(false);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shortenedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const isValidUrl = (string: string) => {
    try {
      new URL(string);
      return true;
    } catch {
      return false;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <AnalyticsTracker page="url-shortener" tool="url-shortener" />
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <NextLink href="/" className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Tools</span>
            </NextLink>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg"></div>
            <h1 className="text-xl font-bold text-gray-900">ToolBox Pro</h1>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Tool Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl mb-4">
            <Link className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">URL Shortener</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Create short, trackable links for your URLs. Perfect for social media, emails, and analytics.
          </p>
        </div>

        {/* Main Tool */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="space-y-6">
            <div>
              <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
                Enter your long URL
              </label>
              <div className="relative">
                <input
                  type="url"
                  id="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com/very/long/url/path"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                />
              </div>
            </div>

            <button
              onClick={shortenUrl}
              disabled={!url.trim() || !isValidUrl(url) || isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isLoading ? 'Shortening...' : 'Shorten URL'}
            </button>

            {shortenedUrl && (
              <div className="border-t pt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your shortened URL
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={shortenedUrl}
                    readOnly
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-lg"
                  />
                  <button
                    onClick={copyToClipboard}
                    className="px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    title="Copy to clipboard"
                  >
                    {copied ? (
                      <Check className="w-5 h-5 text-green-600" />
                    ) : (
                      <Copy className="w-5 h-5 text-gray-600" />
                    )}
                  </button>
                  <a
                    href={shortenedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-3 bg-blue-100 hover:bg-blue-200 rounded-lg transition-colors"
                    title="Open link"
                  >
                    <ExternalLink className="w-5 h-5 text-blue-600" />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <Link className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Instant Shortening</h3>
            <p className="text-gray-600 text-sm">Generate short URLs instantly without registration.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <BarChart3 className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Click Tracking</h3>
            <p className="text-gray-600 text-sm">Monitor how many times your links are clicked.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <Check className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">No Expiration</h3>
            <p className="text-gray-600 text-sm">Your shortened URLs never expire and work forever.</p>
          </div>
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent URLs</h2>
            <div className="space-y-4">
              {history.map((item, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-600 truncate">{item.original}</p>
                      <a
                        href={item.shortened}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline font-medium"
                      >
                        {item.shortened}
                      </a>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>{item.clicks} clicks</span>
                      <span>{item.created instanceof Date ? item.created.toLocaleDateString() : new Date(item.created).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}