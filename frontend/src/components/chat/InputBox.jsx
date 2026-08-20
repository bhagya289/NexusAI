import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Paperclip,
  Mic,
  FileText,
  X,
  Sparkles,
  ArrowUp,
  Image as ImageIcon,
  Film,
  Radio,
} from 'lucide-react';
import { useChat } from '../../context/ChatContext';

export const InputBox = ({
  onOpenUpload,
  onOpenVoice,
  onOpenVoiceAssistant,
  onOpenImageStudio,
  onOpenVideoStudio,
}) => {
  const [text, setText] = useState('');
  const { sendMessage, isTyping, attachedDocument, setAttachedDocument } = useChat();
  const textareaRef = useRef(null);

  // Auto-resize textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [text]);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!text.trim() || isTyping) return;
    sendMessage(text);
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-4">
      {/* Attached Document Pill Tag */}
      {attachedDocument && (
        <div className="mb-2 inline-flex items-center space-x-2 px-3 py-1.5 bg-brand-50 dark:bg-emerald-950/50 border border-brand-200 dark:border-emerald-800/60 rounded-xl text-xs text-brand-700 dark:text-emerald-300 animate-fadeIn shadow-xs">
          <FileText className="w-4 h-4 text-brand-600 dark:text-emerald-400" />
          <span className="font-semibold truncate max-w-xs">{attachedDocument.originalName}</span>
          <button
            onClick={() => setAttachedDocument(null)}
            className="p-0.5 hover:bg-brand-200 dark:hover:bg-emerald-800/40 rounded-full text-brand-600 dark:text-emerald-400"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Input Box */}
      <form
        onSubmit={handleSubmit}
        className="relative bg-white dark:bg-chatgpt-card border border-gray-300 dark:border-chatgpt-border rounded-2xl shadow-lg focus-within:border-brand-500 dark:focus-within:border-emerald-500 transition-all overflow-hidden"
      >
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask NexusAI, type /image or /video to create media..."
          rows={1}
          className="w-full pl-4 pr-32 py-3.5 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none resize-none max-h-44 leading-relaxed"
        />

        {/* Input Action Controls */}
        <div className="absolute right-2 bottom-2.5 flex items-center space-x-1">
          {/* AI Image Studio Button */}
          <button
            type="button"
            onClick={onOpenImageStudio}
            className="p-1.5 text-gray-400 hover:text-purple-500 hover:bg-purple-50 dark:hover:bg-purple-950/30 rounded-lg transition-colors"
            title="Generate AI Image"
          >
            <ImageIcon className="w-4 h-4" />
          </button>

          {/* AI Video Studio Button */}
          <button
            type="button"
            onClick={onOpenVideoStudio}
            className="p-1.5 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors"
            title="Create AI Video"
          >
            <Film className="w-4 h-4" />
          </button>

          {/* Document Upload Button */}
          <button
            type="button"
            onClick={onOpenUpload}
            className="p-1.5 text-gray-400 hover:text-brand-600 dark:hover:text-emerald-400 hover:bg-gray-100 dark:hover:bg-chatgpt-sidebarHover rounded-lg transition-colors"
            title="Upload PDF / Document for Q&A"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          {/* Hands-Free Voice Assistant Button */}
          <button
            type="button"
            onClick={onOpenVoiceAssistant}
            className="p-1.5 text-gray-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded-lg transition-colors"
            title="Hands-Free Conversational Voice Assistant"
          >
            <Radio className="w-4 h-4" />
          </button>

          {/* Send Button */}
          <button
            type="submit"
            disabled={!text.trim() || isTyping}
            className="w-8 h-8 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-30 disabled:hover:bg-brand-600 text-white flex items-center justify-center transition-all shadow-md ml-1"
            title="Send Message"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </form>

      <p className="text-[11px] text-center text-gray-400 dark:text-gray-500 mt-2">
        NexusAI Multimodal: Type <code className="bg-gray-200 dark:bg-gray-800 px-1 py-0.5 rounded text-brand-600 dark:text-emerald-400">/image</code> for Art or <code className="bg-gray-200 dark:bg-gray-800 px-1 py-0.5 rounded text-rose-500">/video</code> for Cinematic Renders.
      </p>
    </div>
  );
};
