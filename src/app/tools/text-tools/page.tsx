'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Type, ArrowLeft, Copy, Check } from 'lucide-react';

export default function TextTools() {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState('');

  const copyToClipboard = async (content: string, type: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(type);
      setTimeout(() => setCopied(''), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const tools = [
    {
      name: 'Word Count',
      result: text.trim() ? text.trim().split(/\s+/).length : 0,
      unit: 'words'
    },
    {
      name: 'Character Count',
      result: text.length,
      unit: 'characters'
    },
    {
      name: 'Character Count (No Spaces)',
      result: text.replace(/\s/g, '').length,
      unit: 'characters'
    },
    {
      name: 'Sentence Count',
      result: text.trim() ? text.split(/[.!?]+/).filter(s => s.trim().length > 0).length : 0,
      unit: 'sentences'
    },
    {
      name: 'Paragraph Count',
      result: text.trim() ? text.split(/\n\s*\n/).filter(p => p.trim().length > 0).length : 0,
      unit: 'paragraphs'
    },
    {
      name: 'Line Count',
      result: text.trim() ? text.split('\n').length : 0,
      unit: 'lines'
    }
  ];

  const transformations = [
    {
      name: 'UPPERCASE',
      transform: (text: string) => text.toUpperCase(),
      id: 'uppercase'
    },
    {
      name: 'lowercase',
      transform: (text: string) => text.toLowerCase(),
      id: 'lowercase'
    },
    {
      name: 'Title Case',
      transform: (text: string) => text.replace(/\w\S*/g, (txt) => 
        txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
      ),
      id: 'title'
    },
    {
      name: 'Sentence case',
      transform: (text: string) => text.charAt(0).toUpperCase() + text.slice(1).toLowerCase(),
      id: 'sentence'
    },
    {
      name: 'camelCase',
      transform: (text: string) => text.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => 
        index === 0 ? word.toLowerCase() : word.toUpperCase()
      ).replace(/\s+/g, ''),
      id: 'camel'
    },
    {
      name: 'snake_case',
      transform: (text: string) => text.toLowerCase().replace(/\s+/g, '_'),
      id: 'snake'
    },
    {
      name: 'kebab-case',
      transform: (text: string) => text.toLowerCase().replace(/\s+/g, '-'),
      id: 'kebab'
    },
    {
      name: 'Reverse Text',
      transform: (text: string) => text.split('').reverse().join(''),
      id: 'reverse'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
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
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-100 to-red-100 rounded-xl mb-4">
            <Type className="w-8 h-8 text-orange-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Text Tools</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Analyze, count, and transform your text with powerful tools for writers, developers, and content creators.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Input Section */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Enter Your Text</h2>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste or type your text here to analyze and transform it..."
              className="w-full h-64 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
            />
            
            {/* Quick Actions */}
            <div className="flex space-x-2 mt-4">
              <button
                onClick={() => setText('')}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors"
              >
                Clear
              </button>
              <button
                onClick={() => copyToClipboard(text, 'original')}
                className="px-4 py-2 bg-orange-100 hover:bg-orange-200 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1"
              >
                {copied === 'original' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>Copy</span>
              </button>
            </div>
          </div>

          {/* Statistics */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Text Statistics</h2>
            <div className="space-y-4">
              {tools.map((tool, index) => (
                <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                  <span className="text-gray-700 font-medium">{tool.name}</span>
                  <span className="text-orange-600 font-bold">
                    {tool.result} {tool.unit}
                  </span>
                </div>
              ))}
            </div>

            {/* Reading Time */}
            <div className="mt-6 p-4 bg-orange-50 rounded-lg">
              <h3 className="font-semibold text-orange-900 mb-2">Reading Time</h3>
              <p className="text-orange-700 text-sm">
                Approximately {Math.ceil((text.trim().split(/\s+/).length || 0) / 200)} minute(s) to read
              </p>
              <p className="text-orange-600 text-xs mt-1">
                Based on 200 words per minute
              </p>
            </div>
          </div>
        </div>

        {/* Text Transformations */}
        <div className="mt-8 bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Text Transformations</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {transformations.map((transformation, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900">{transformation.name}</h3>
                  <button
                    onClick={() => copyToClipboard(transformation.transform(text), transformation.id)}
                    disabled={!text.trim()}
                    className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Copy transformation"
                  >
                    {copied === transformation.id ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 min-h-16 max-h-32 overflow-y-auto">
                  <p className="text-sm text-gray-700 break-words">
                    {text ? transformation.transform(text) : `Example: ${transformation.transform('Hello World Example Text')}`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-4 gap-6 mt-12">
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Type className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Word Count</h3>
            <p className="text-gray-600 text-sm">Count words, characters, sentences, and paragraphs.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Type className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Case Converter</h3>
            <p className="text-gray-600 text-sm">Transform text to different cases and formats.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Type className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Reading Time</h3>
            <p className="text-gray-600 text-sm">Calculate estimated reading time for your content.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Copy className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Quick Copy</h3>
            <p className="text-gray-600 text-sm">One-click copy for all transformations and results.</p>
          </div>
        </div>
      </div>
    </div>
  );
}