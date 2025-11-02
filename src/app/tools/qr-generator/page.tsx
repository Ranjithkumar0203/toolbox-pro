'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { AnalyticsTracker, useAnalytics } from '@/components/AnalyticsTracker';
import { QrCode, ArrowLeft, Download, Settings } from 'lucide-react';

export default function QRCodeGenerator() {
  const [text, setText] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [size, setSize] = useState(256);
  const [errorLevel, setErrorLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [foregroundColor, setForegroundColor] = useState('#000000');
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analytics = useAnalytics();

  // Test QR generation on component mount
  useEffect(() => {
    const testGeneration = async () => {
      try {
        const testUrl = await QRCode.toDataURL('Test QR Code');
        console.log('QR Code library is working:', testUrl ? 'Yes' : 'No');
      } catch (error) {
        console.error('QR Code library test failed:', error);
      }
    };
    testGeneration();
  }, []);

  const generateQR = async () => {
    if (!text.trim()) {
      alert('Please enter some text to generate QR code');
      return;
    }

    try {
      const canvas = canvasRef.current;
      if (!canvas) {
        console.error('Canvas not found');
        alert('Canvas not found. Please try refreshing the page.');
        return;
      }

      console.log('Generating QR code for:', text);
      console.log('Canvas dimensions:', size, 'x', size);

      // Clear the canvas first
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }

      // Generate QR code on canvas
      await QRCode.toCanvas(canvas, text, {
        width: size,
        margin: 2,
        errorCorrectionLevel: errorLevel,
        color: {
          dark: foregroundColor,
          light: backgroundColor,
        },
      });

      // Get data URL for download functionality
      const dataUrl = canvas.toDataURL('image/png');
      setQrCodeUrl(dataUrl);
      
      // Track QR code generation
      try {
        analytics.trackToolUsage('qr-generator', 'generate');
      } catch (error) {
        console.warn('Analytics tracking failed:', error);
      }
      
      console.log('QR Code generated successfully');
    } catch (error) {
      console.error('Error generating QR code:', error);
      alert(`Error generating QR code: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const downloadQR = () => {
    if (!qrCodeUrl) return;

    const link = document.createElement('a');
    link.download = 'qrcode.png';
    link.href = qrCodeUrl;
    link.click();
  };

  const presetTexts = [
    { label: 'WiFi Network', value: 'WIFI:T:WPA;S:MyNetwork;P:password;;' },
    { label: 'Contact Card', value: 'BEGIN:VCARD\nVERSION:3.0\nFN:John Doe\nTEL:+1234567890\nEMAIL:john@example.com\nEND:VCARD' },
    { label: 'Website URL', value: 'https://example.com' },
    { label: 'Email Address', value: 'mailto:contact@example.com' },
    { label: 'Phone Number', value: 'tel:+1234567890' },
    { label: 'SMS Message', value: 'sms:+1234567890?body=Hello World' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
      <AnalyticsTracker page="qr-generator" tool="qr-generator" />
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/" className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Tools</span>
            </Link>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg"></div>
            <h1 className="text-xl font-bold text-gray-900">ToolBox Pro</h1>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Tool Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl mb-4">
            <QrCode className="w-8 h-8 text-purple-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">QR Code Generator</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Generate QR codes for text, URLs, WiFi credentials, contact cards, and more. Customize colors and download instantly.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Content & Settings</h2>
            
            {/* Text Input */}
            <div className="mb-6">
              <label htmlFor="text" className="block text-sm font-medium text-gray-700 mb-2">
                Text or URL to encode
              </label>
              <textarea
                id="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter text, URL, or any content to generate QR code..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                rows={4}
              />
            </div>

            {/* Presets */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quick Templates
              </label>
              <div className="grid grid-cols-2 gap-2">
                {presetTexts.map((preset, index) => (
                  <button
                    key={index}
                    onClick={() => setText(preset.value)}
                    className="text-left px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Settings */}
            <div className="border-t pt-6">
              <div className="flex items-center space-x-2 mb-4">
                <Settings className="w-5 h-5 text-gray-600" />
                <h3 className="font-semibold text-gray-900">Customization</h3>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Size
                  </label>
                  <select
                    value={size}
                    onChange={(e) => setSize(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value={128}>128x128</option>
                    <option value={256}>256x256</option>
                    <option value={512}>512x512</option>
                    <option value={1024}>1024x1024</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Error Correction
                  </label>
                  <select
                    value={errorLevel}
                    onChange={(e) => setErrorLevel(e.target.value as 'L' | 'M' | 'Q' | 'H')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="L">Low (7%)</option>
                    <option value="M">Medium (15%)</option>
                    <option value="Q">Quartile (25%)</option>
                    <option value="H">High (30%)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Foreground Color
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={foregroundColor}
                      onChange={(e) => setForegroundColor(e.target.value)}
                      className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={foregroundColor}
                      onChange={(e) => setForegroundColor(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Background Color
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={backgroundColor}
                      onChange={(e) => setBackgroundColor(e.target.value)}
                      className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={backgroundColor}
                      onChange={(e) => setBackgroundColor(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={generateQR}
              disabled={!text.trim()}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Generate QR Code
            </button>
          </div>

          {/* Preview Section */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Preview & Download</h2>
            
            <div className="text-center">
              {/* Always render canvas, but hide it initially */}
              <div className="space-y-6">
                <div className="inline-block p-4 bg-gray-50 rounded-xl">
                  <canvas
                    ref={canvasRef}
                    className={`mx-auto border border-gray-200 rounded-lg ${!qrCodeUrl ? 'hidden' : ''}`}
                    style={{ maxWidth: '100%', height: 'auto' }}
                    width={size}
                    height={size}
                  />
                  
                  {/* Show placeholder when no QR code */}
                  {!qrCodeUrl && (
                    <div className="w-64 h-64 mx-auto flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
                      <div className="text-center">
                        <QrCode className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                        <p className="text-gray-500 text-sm">QR Code will appear here</p>
                      </div>
                    </div>
                  )}
                </div>

                {qrCodeUrl ? (
                  <div className="space-y-3">
                    <button
                      onClick={downloadQR}
                      className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
                    >
                      <Download className="w-5 h-5" />
                      <span>Download PNG</span>
                    </button>

                    <div className="text-sm text-gray-600">
                      <p>Size: {size}x{size} pixels</p>
                      <p>Format: PNG</p>
                      <p>Error Correction: {errorLevel}</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-500">Enter text above and click &quot;Generate QR Code&quot; to create your QR code</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-4 gap-6 mt-12">
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <QrCode className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">High Quality</h3>
            <p className="text-gray-600 text-sm">Generate crisp, scalable QR codes up to 1024x1024 pixels.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Settings className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Customizable</h3>
            <p className="text-gray-600 text-sm">Choose colors, size, and error correction level.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Download className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Instant Download</h3>
            <p className="text-gray-600 text-sm">Download your QR codes immediately as PNG files.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <QrCode className="w-6 h-6 text-pink-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Multiple Types</h3>
            <p className="text-gray-600 text-sm">Support for URLs, text, WiFi, contacts, and more.</p>
          </div>
        </div>
      </div>
    </div>
  );
}