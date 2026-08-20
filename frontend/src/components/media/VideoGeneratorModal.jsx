import React, { useState } from 'react';
import { Film, Video, Sparkles, X, Play, Camera } from 'lucide-react';
import { useChat } from '../../context/ChatContext';

export const VideoGeneratorModal = ({ isOpen, onClose }) => {
  const [prompt, setPrompt] = useState('');
  const [motionStyle, setMotionStyle] = useState('Drone Flyover');
  const [videoStyle, setVideoStyle] = useState('Cinematic 4K');
  const { sendMessage, showToast } = useChat();

  const presets = [
    'Cinematic drone camera sweep over turquoise ocean waves crashing on golden beach',
    'Slow motion rain falling on neon-lit window glass in Tokyo at midnight',
    'Timelapse of milky way galaxy stars rotating over snow-covered mountain peaks',
    'Smooth camera pan across futuristic greenhouse filled with glowing bioluminescent plants',
  ];

  const motionOptions = ['Drone Flyover', '360° Orbit Camera', 'Slow Motion 120FPS', 'Cinematic Pan & Zoom'];
  const styleOptions = ['Cinematic 4K', 'Cyberpunk Realism', 'Anime Animation', 'Hyperlapse'];

  const handleGenerate = (e) => {
    if (e) e.preventDefault();
    if (!prompt.trim()) return;

    const fullPrompt = `/video ${prompt.trim()} [Camera: ${motionStyle}, Style: ${videoStyle}]`;
    sendMessage(fullPrompt);
    showToast('AI Video Creation render initiated!', 'info');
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
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 to-amber-500 text-white flex items-center justify-center shadow-md">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-lg text-gray-900 dark:text-white">
              AI Text-to-Video Studio
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Generate 60FPS cinematic AI video clips with customized camera motion controls.
            </p>
          </div>
        </div>

        <form onSubmit={handleGenerate} className="space-y-4">
          {/* Video Prompt */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Video Scenario Description
            </label>
            <textarea
              rows={3}
              required
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the motion scene, lighting, camera movement, and subject..."
              className="w-full p-3 text-sm bg-gray-50 dark:bg-chatgpt-main text-gray-900 dark:text-gray-100 rounded-xl border border-gray-300 dark:border-chatgpt-border focus:outline-none focus:border-rose-500 transition-colors resize-none"
            />
          </div>

          {/* Quick Presets */}
          <div>
            <span className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Preset Video Concepts
            </span>
            <div className="flex flex-wrap gap-1.5">
              {presets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPrompt(preset)}
                  className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-chatgpt-sidebarHover hover:bg-gray-200 dark:hover:bg-gray-700 text-xs text-gray-700 dark:text-gray-300 transition-colors text-left truncate max-w-xs"
                >
                  🎬 {preset.slice(0, 35)}...
                </button>
              ))}
            </div>
          </div>

          {/* Controls: Motion & Style */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Camera Motion
              </label>
              <select
                value={motionStyle}
                onChange={(e) => setMotionStyle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-gray-50 dark:bg-chatgpt-main text-gray-800 dark:text-gray-200 rounded-xl border border-gray-300 dark:border-chatgpt-border focus:outline-none"
              >
                {motionOptions.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Render Style
              </label>
              <select
                value={videoStyle}
                onChange={(e) => setVideoStyle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-gray-50 dark:bg-chatgpt-main text-gray-800 dark:text-gray-200 rounded-xl border border-gray-300 dark:border-chatgpt-border focus:outline-none"
              >
                {styleOptions.map((s) => (
                  <option key={s} value={s}>{s}</option>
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
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 disabled:opacity-50 text-white text-xs font-semibold shadow-md transition-all flex items-center justify-center space-x-2"
            >
              <Film className="w-4 h-4" />
              <span>Render AI Video</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
