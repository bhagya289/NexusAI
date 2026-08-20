import React, { useState } from 'react';
import { Image, Sparkles, X, Wand2, Download, Layers, Maximize2 } from 'lucide-react';
import { useChat } from '../../context/ChatContext';

export const ImageGeneratorModal = ({ isOpen, onClose }) => {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('Photorealistic 8K');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const { sendMessage, showToast } = useChat();

  const presets = [
    'Futuristic cyberpunk city street at night with neon signs & rain reflections',
    'Minimalist geometric vector logo of an AI brain, sleek gradient',
    'Digital oil painting of a majestic mystical owl in a cosmic forest',
    'Cinematic 3D render of a futuristic electric sports car floating over clouds',
    'Anime artwork of a warrior samurai standing under cherry blossom trees',
  ];

  const styles = ['Photorealistic 8K', 'Anime & Digital Art', '3D Render', 'Cyberpunk', 'Cinematic', 'Oil Painting'];
  const ratios = ['16:9', '1:1', '9:16'];

  const handleGenerate = (e) => {
    if (e) e.preventDefault();
    if (!prompt.trim()) return;

    const fullPrompt = `/image ${prompt.trim()} [Style: ${style}, Aspect: ${aspectRatio}]`;
    sendMessage(fullPrompt);
    showToast('AI Image creation initiated!', 'info');
    onClose();
    setPrompt('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-xl bg-white dark:bg-chatgpt-card border border-gray-200 dark:border-chatgpt-border rounded-2xl p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 dark:hover:text-white p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-md">
            <Image className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-lg text-gray-900 dark:text-white">
              AI Text-to-Image Studio
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Transform your text descriptions into high-definition AI generated artwork.
            </p>
          </div>
        </div>

        <form onSubmit={handleGenerate} className="space-y-4">
          {/* Prompt Input */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Image Description / Prompt
            </label>
            <textarea
              rows={3}
              required
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the image you want to generate in detail..."
              className="w-full p-3 text-sm bg-gray-50 dark:bg-chatgpt-main text-gray-900 dark:text-gray-100 rounded-xl border border-gray-300 dark:border-chatgpt-border focus:outline-none focus:border-indigo-500 transition-colors resize-none"
            />
          </div>

          {/* Quick Preset Prompts */}
          <div>
            <span className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Popular Prompt Ideas
            </span>
            <div className="flex flex-wrap gap-1.5">
              {presets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPrompt(preset)}
                  className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-chatgpt-sidebarHover hover:bg-gray-200 dark:hover:bg-gray-700 text-xs text-gray-700 dark:text-gray-300 transition-colors text-left truncate max-w-xs"
                >
                  ✨ {preset.slice(0, 35)}...
                </button>
              ))}
            </div>
          </div>

          {/* Options Grid: Style & Aspect Ratio */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Art Style
              </label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-gray-50 dark:bg-chatgpt-main text-gray-800 dark:text-gray-200 rounded-xl border border-gray-300 dark:border-chatgpt-border focus:outline-none"
              >
                {styles.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Aspect Ratio
              </label>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-gray-50 dark:bg-chatgpt-main text-gray-800 dark:text-gray-200 rounded-xl border border-gray-300 dark:border-chatgpt-border focus:outline-none"
              >
                {ratios.map((r) => (
                  <option key={r} value={r}>{r} {r === '16:9' ? 'Landscape' : r === '1:1' ? 'Square' : 'Portrait'}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-2 flex items-center space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-gray-300 dark:border-chatgpt-border text-gray-700 dark:text-gray-300 text-xs font-semibold hover:bg-gray-100 dark:hover:bg-chatgpt-sidebarHover"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!prompt.trim()}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 text-white text-xs font-semibold shadow-md transition-all flex items-center justify-center space-x-2"
            >
              <Wand2 className="w-4 h-4" />
              <span>Generate AI Image</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
