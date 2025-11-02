'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Palette, ArrowLeft, Copy, Check, RefreshCw, Download } from 'lucide-react';

interface Color {
  hex: string;
  rgb: string;
  hsl: string;
}

export default function ColorPaletteGenerator() {
  const [baseColor, setBaseColor] = useState('#3B82F6');
  const [paletteType, setPaletteType] = useState('complementary');
  const [palette, setPalette] = useState<Color[]>([]);
  const [copied, setCopied] = useState('');

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };

  const hexToHsl = (hex: string) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return null;

    const { r, g, b } = rgb;
    const rNorm = r / 255;
    const gNorm = g / 255;
    const bNorm = b / 255;

    const max = Math.max(rNorm, gNorm, bNorm);
    const min = Math.min(rNorm, gNorm, bNorm);
    let h, s;
    const l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case rNorm: h = (gNorm - bNorm) / d + (gNorm < bNorm ? 6 : 0); break;
        case gNorm: h = (bNorm - rNorm) / d + 2; break;
        case bNorm: h = (rNorm - gNorm) / d + 4; break;
        default: h = 0;
      }
      h /= 6;
    }

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100)
    };
  };

  const hslToHex = (h: number, s: number, l: number) => {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = (n: number) => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  };

  const generatePalette = () => {
    const hsl = hexToHsl(baseColor);
    if (!hsl) return;

    const { h, s, l } = hsl;
    let colors: Color[] = [];

    switch (paletteType) {
      case 'complementary':
        colors = [
          createColor(baseColor),
          createColor(hslToHex((h + 180) % 360, s, l))
        ];
        break;
      
      case 'triadic':
        colors = [
          createColor(baseColor),
          createColor(hslToHex((h + 120) % 360, s, l)),
          createColor(hslToHex((h + 240) % 360, s, l))
        ];
        break;
      
      case 'analogous':
        colors = [
          createColor(hslToHex((h - 30 + 360) % 360, s, l)),
          createColor(baseColor),
          createColor(hslToHex((h + 30) % 360, s, l)),
          createColor(hslToHex((h + 60) % 360, s, l))
        ];
        break;
      
      case 'monochromatic':
        colors = [
          createColor(hslToHex(h, s, Math.max(10, l - 40))),
          createColor(hslToHex(h, s, Math.max(10, l - 20))),
          createColor(baseColor),
          createColor(hslToHex(h, s, Math.min(90, l + 20))),
          createColor(hslToHex(h, s, Math.min(90, l + 40)))
        ];
        break;
      
      case 'tetradic':
        colors = [
          createColor(baseColor),
          createColor(hslToHex((h + 90) % 360, s, l)),
          createColor(hslToHex((h + 180) % 360, s, l)),
          createColor(hslToHex((h + 270) % 360, s, l))
        ];
        break;
      
      case 'split-complementary':
        colors = [
          createColor(baseColor),
          createColor(hslToHex((h + 150) % 360, s, l)),
          createColor(hslToHex((h + 210) % 360, s, l))
        ];
        break;
    }

    setPalette(colors);
  };

  const createColor = (hex: string): Color => {
    const rgb = hexToRgb(hex);
    const hsl = hexToHsl(hex);
    return {
      hex: hex.toUpperCase(),
      rgb: rgb ? `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` : '',
      hsl: hsl ? `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` : ''
    };
  };

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(''), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const exportPalette = () => {
    if (palette.length === 0) {
      alert('Please generate a palette first before exporting CSS.');
      return;
    }

    const css = palette.map((color, index) => 
      `  --color-${index + 1}: ${color.hex};`
    ).join('\n');
    
    const fullCss = `:root {\n${css}\n}`;
    copyToClipboard(fullCss, 'css-export');
    
    // Show success message
    console.log('CSS exported to clipboard:', fullCss);
  };

  const randomColor = () => {
    const randomHex = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
    setBaseColor(randomHex);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100">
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
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-pink-100 to-purple-100 rounded-xl mb-4">
            <Palette className="w-8 h-8 text-pink-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Color Palette Generator</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Generate beautiful color palettes for your designs. Choose from multiple harmony types and export as CSS.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Controls */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Color Settings</h2>
            
            {/* Base Color */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Base Color
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="color"
                  value={baseColor}
                  onChange={(e) => setBaseColor(e.target.value)}
                  className="w-16 h-16 border border-gray-300 rounded-lg cursor-pointer"
                />
                <div className="flex-1">
                  <input
                    type="text"
                    value={baseColor}
                    onChange={(e) => setBaseColor(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 font-mono text-sm"
                    placeholder="#3B82F6"
                  />
                </div>
                <button
                  onClick={randomColor}
                  className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  title="Random color"
                >
                  <RefreshCw className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Palette Type */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Palette Type
              </label>
              <select
                value={paletteType}
                onChange={(e) => setPaletteType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
              >
                <option value="complementary">Complementary</option>
                <option value="triadic">Triadic</option>
                <option value="analogous">Analogous</option>
                <option value="monochromatic">Monochromatic</option>
                <option value="tetradic">Tetradic</option>
                <option value="split-complementary">Split Complementary</option>
              </select>
            </div>

            <button
              onClick={generatePalette}
              className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-pink-700 hover:to-purple-700 transition-all mb-4"
            >
              Generate Palette
            </button>

            {palette.length > 0 && (
              <button
                onClick={exportPalette}
                className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-gray-700 transition-all flex items-center justify-center space-x-2"
              >
                {copied === 'css-export' ? (
                  <>
                    <Download className="w-4 h-4" />
                    <span>CSS Copied!</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Export CSS</span>
                  </>
                )}
              </button>
            )}

            {/* Palette Description */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2">About {paletteType.replace('-', ' ')} Colors</h3>
              <p className="text-sm text-gray-600">
                {paletteType === 'complementary' && 'Colors opposite each other on the color wheel. High contrast and vibrant.'}
                {paletteType === 'triadic' && 'Three colors evenly spaced on the color wheel. Vibrant and balanced.'}
                {paletteType === 'analogous' && 'Colors next to each other on the color wheel. Harmonious and pleasing.'}
                {paletteType === 'monochromatic' && 'Different shades and tints of the same color. Clean and elegant.'}
                {paletteType === 'tetradic' && 'Four colors forming a rectangle on the color wheel. Rich color scheme.'}
                {paletteType === 'split-complementary' && 'A color and the two colors adjacent to its complement. Balanced contrast.'}
              </p>
            </div>
          </div>

          {/* Palette Display */}
          <div className="lg:col-span-2">
            {palette.length > 0 ? (
              <div className="bg-white rounded-2xl shadow-xl p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Color Palette</h2>
                  <span className="text-sm text-gray-500">{palette.length} colors</span>
                </div>

                {/* Large Color Swatches */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
                  {palette.map((color, index) => (
                    <div
                      key={index}
                      className="aspect-square rounded-xl shadow-lg cursor-pointer hover:scale-105 transition-transform"
                      style={{ backgroundColor: color.hex }}
                      onClick={() => copyToClipboard(color.hex, `color-${index}`)}
                      title={`Click to copy ${color.hex}`}
                    >
                      <div className="w-full h-full rounded-xl bg-black bg-opacity-0 hover:bg-opacity-10 transition-all flex items-center justify-center">
                        {copied === `color-${index}` && (
                          <Check className="w-6 h-6 text-white drop-shadow-lg" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Color Details */}
                <div className="space-y-4">
                  {palette.map((color, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center space-x-4">
                        <div
                          className="w-16 h-16 rounded-lg shadow-md flex-shrink-0"
                          style={{ backgroundColor: color.hex }}
                        ></div>
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">HEX</label>
                            <div className="flex items-center space-x-2">
                              <span className="font-mono text-sm">{color.hex}</span>
                              <button
                                onClick={() => copyToClipboard(color.hex, `hex-${index}`)}
                                className="p-1 text-gray-400 hover:text-gray-600"
                              >
                                {copied === `hex-${index}` ? (
                                  <Check className="w-4 h-4 text-green-600" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">RGB</label>
                            <div className="flex items-center space-x-2">
                              <span className="font-mono text-sm">{color.rgb}</span>
                              <button
                                onClick={() => copyToClipboard(color.rgb, `rgb-${index}`)}
                                className="p-1 text-gray-400 hover:text-gray-600"
                              >
                                {copied === `rgb-${index}` ? (
                                  <Check className="w-4 h-4 text-green-600" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">HSL</label>
                            <div className="flex items-center space-x-2">
                              <span className="font-mono text-sm">{color.hsl}</span>
                              <button
                                onClick={() => copyToClipboard(color.hsl, `hsl-${index}`)}
                                className="p-1 text-gray-400 hover:text-gray-600"
                              >
                                {copied === `hsl-${index}` ? (
                                  <Check className="w-4 h-4 text-green-600" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* CSS Export Preview */}
                <div className="bg-gray-50 rounded-lg p-4 mt-6">
                  <h3 className="font-semibold text-gray-900 mb-2 flex items-center space-x-2">
                    <Download className="w-4 h-4" />
                    <span>CSS Variables Preview</span>
                  </h3>
                  <pre className="text-sm font-mono text-gray-700 bg-white p-3 rounded border overflow-x-auto">
{`:root {
${palette.map((color, index) => `  --color-${index + 1}: ${color.hex};`).join('\n')}
}`}
                  </pre>
                  <p className="text-xs text-gray-500 mt-2">
                    Click &quot;Export CSS&quot; above to copy this code to your clipboard
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
                <Palette className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No Palette Generated</h3>
                <p className="text-gray-500">Choose a base color and palette type, then click &quot;Generate Palette&quot;</p>
              </div>
            )}
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-4 gap-6 mt-12">
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Palette className="w-6 h-6 text-pink-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Multiple Harmonies</h3>
            <p className="text-gray-600 text-sm">6 different color harmony types to choose from.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Copy className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Easy Copy</h3>
            <p className="text-gray-600 text-sm">Copy colors in HEX, RGB, or HSL format.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Download className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">CSS Export</h3>
            <p className="text-gray-600 text-sm">Export your palette as CSS custom properties.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <RefreshCw className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Random Colors</h3>
            <p className="text-gray-600 text-sm">Generate random base colors for inspiration.</p>
          </div>
        </div>
      </div>
    </div>
  );
}