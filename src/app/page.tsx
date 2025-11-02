'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTrafficSourceTracking, trackEvent } from '../components/Analytics';
import { AnalyticsTracker } from '../components/AnalyticsTracker';
import { 
  Link as LinkIcon, 
  QrCode, 
  Key, 
  Type, 
  Palette, 
  Calculator,
  Search,
  ArrowRight,
  Users,
  TrendingUp
} from 'lucide-react';

interface Tool {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  category: string;
  popular: boolean;
}

const tools: Tool[] = [
  {
    id: 'url-shortener',
    name: 'URL Shortener',
    description: 'Create short, trackable links for your URLs',
    icon: LinkIcon,
    category: 'Web Tools',
    popular: true
  },
  {
    id: 'qr-generator',
    name: 'QR Code Generator',
    description: 'Generate QR codes for text, URLs, and more',
    icon: QrCode,
    category: 'Generators',
    popular: true
  },
  {
    id: 'password-generator',
    name: 'Password Generator',
    description: 'Create secure, random passwords',
    icon: Key,
    category: 'Security',
    popular: true
  },
  {
    id: 'text-tools',
    name: 'Text Tools',
    description: 'Word counter, case converter, and text utilities',
    icon: Type,
    category: 'Text Tools',
    popular: false
  },
  {
    id: 'color-palette',
    name: 'Color Palette Generator',
    description: 'Generate beautiful color palettes for design',
    icon: Palette,
    category: 'Design',
    popular: true
  },
  {
    id: 'unit-converter',
    name: 'Unit Converter',
    description: 'Convert between different units of measurement',
    icon: Calculator,
    category: 'Calculators',
    popular: false
  }
];

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showAdmin] = useState(() => 
    typeof window !== 'undefined' && 
    localStorage.getItem('toolbox_admin_enabled') === 'true'
  );

  useTrafficSourceTracking();

  const categories = ['All', ...Array.from(new Set(tools.map(tool => tool.category)))];
  
  const filteredTools = tools.filter(tool => {
    const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || tool.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const popularTools = tools.filter(tool => tool.popular);

  const handleToolClick = (toolName: string) => {
    trackEvent('tool_click', 'Navigation', toolName);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    if (query.length > 2) {
      trackEvent('search', 'User Interaction', query);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <AnalyticsTracker page="home" />
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg"></div>
            <h1 className="text-xl font-bold text-gray-900">ToolBox Pro</h1>
          </div>
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <Users className="w-4 h-4" />
              <span>2.3M+ users</span>
            </div>
            <div className="flex items-center space-x-1">
              <TrendingUp className="w-4 h-4" />
              <span>15M+ tools used</span>
            </div>
            {showAdmin && (
              <Link 
                href="/admin" 
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg font-medium transition-colors"
              >
                📊 Admin
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Free Online Tools
            <span className="block text-3xl md:text-4xl text-blue-600 mt-2">
              For Everything You Need
            </span>
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Access powerful, free online tools for development, design, security, and productivity. 
            No signup required, instant results.
          </p>

          {/* Search Bar */}
          <div className="relative max-w-md mx-auto mb-12">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search tools..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  selectedCategory === category
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Tools */}
      {searchQuery === '' && selectedCategory === 'All' && (
        <section className="py-8 px-4">
          <div className="max-w-6xl mx-auto">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">🔥 Most Popular Tools</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {popularTools.map(tool => {
                const IconComponent = tool.icon;
                return (
                  <Link key={tool.id} href={`/tools/${tool.id}`} onClick={() => handleToolClick(tool.name)}>
                    <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-gray-100 hover:border-blue-200 cursor-pointer group">
                      <div className="flex items-start space-x-4">
                        <div className="p-3 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg group-hover:from-blue-200 group-hover:to-purple-200 transition-all">
                          <IconComponent className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 mb-2">{tool.name}</h4>
                          <p className="text-gray-600 text-sm mb-3">{tool.description}</p>
                          <div className="flex items-center text-blue-600 text-sm font-medium">
                            <span>Use tool</span>
                            <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* All Tools */}
      <section className="py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            {searchQuery || selectedCategory !== 'All' ? 'Search Results' : 'All Tools'}
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTools.map(tool => {
              const IconComponent = tool.icon;
              return (
                <Link key={tool.id} href={`/tools/${tool.id}`} onClick={() => handleToolClick(tool.name)}>
                  <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 p-6 border border-gray-100 hover:border-blue-200 cursor-pointer group">
                    <div className="flex items-start space-x-4">
                      <div className="p-3 bg-gray-100 rounded-lg group-hover:bg-blue-50 transition-all">
                        <IconComponent className="w-6 h-6 text-gray-600 group-hover:text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 mb-2">{tool.name}</h4>
                        <p className="text-gray-600 text-sm mb-3">{tool.description}</p>
                        <span className="inline-block px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                          {tool.category}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {filteredTools.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No tools found matching your search.</p>
            </div>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white py-16 px-4 mt-16">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-3xl font-bold text-gray-900 mb-12">Trusted by Millions</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">2.3M+</div>
              <div className="text-gray-600">Monthly Users</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">15M+</div>
              <div className="text-gray-600">Tools Used</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">99.9%</div>
              <div className="text-gray-600">Uptime</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg"></div>
            <h4 className="text-xl font-bold">ToolBox Pro</h4>
          </div>
          <p className="text-gray-400 mb-8">
            Free online tools for developers, designers, and everyone in between.
          </p>
          <div className="flex items-center justify-center space-x-6 text-sm text-gray-400">
            <a href="#" className="hover:text-white transition">Privacy Policy</a>
            <a href="#" className="hover:text-white transition">Terms of Service</a>
            <a href="#" className="hover:text-white transition">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
