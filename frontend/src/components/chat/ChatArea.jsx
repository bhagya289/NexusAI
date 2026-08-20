import React, { useRef, useEffect } from 'react';
import {
  Bot,
  Sparkles,
  Code,
  FileText,
  Database,
  Cpu,
  Loader2,
  Image as ImageIcon,
  Film,
  Radio,
} from 'lucide-react';
import { useChat } from '../../context/ChatContext';
import { MessageItem } from './MessageItem';
import { InputBox } from './InputBox';

export const ChatArea = ({
  onOpenUpload,
  onOpenVoice,
  onOpenVoiceAssistant,
  onOpenImageStudio,
  onOpenVideoStudio,
}) => {
  const {
    messages,
    activeConversation,
    loadingMessages,
    isTyping,
    sendMessage,
    regenerateResponse,
  } = useChat();

  const messagesEndRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const quickPrompts = [
    {
      icon: <ImageIcon className="w-5 h-5 text-purple-500" />,
      title: 'Generate AI Image',
      prompt: 'generate image of a futuristic neon robot sitting in a retro cafe in Tokyo',
    },
    {
      icon: <Film className="w-5 h-5 text-rose-500" />,
      title: 'Create AI Video',
      prompt: 'generate video of a cinematic drone flyover across tropical turquoise ocean waves at sunset',
    },
    {
      icon: <Code className="w-5 h-5 text-indigo-500" />,
      title: 'Write Async Utility',
      prompt: 'Write a modern JavaScript async fetch function with auto-retry and exponential backoff.',
    },
    {
      icon: <FileText className="w-5 h-5 text-emerald-500" />,
      title: 'PDF Document RAG',
      prompt: 'How do I upload a PDF document and ask questions about its content in NexusAI?',
    },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-50/50 dark:bg-chatgpt-main overflow-hidden relative">
      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto">
        {loadingMessages ? (
          <div className="h-full flex flex-col items-center justify-center space-y-3 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin text-brand-600 dark:text-emerald-400" />
            <p className="text-sm font-medium">Loading chat history...</p>
          </div>
        ) : messages.length === 0 ? (
          /* Empty State Hero Screen */
          <div className="min-h-full flex flex-col items-center justify-center p-6 text-center max-w-3xl mx-auto animate-fadeIn">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-emerald-500 flex items-center justify-center text-white shadow-xl mb-6">
              <Bot className="w-9 h-9" />
            </div>

            <h1 className="font-heading font-bold text-2xl md:text-3xl text-gray-900 dark:text-white mb-2">
              What can I create for you today?
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 max-w-md">
              Chat, generate AI images, render cinematic AI videos, dictated by hands-free voice, or upload PDFs.
            </p>

            {/* Prompt Recommendation Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              {quickPrompts.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => sendMessage(item.prompt)}
                  className="p-4 rounded-2xl border border-gray-200 dark:border-chatgpt-border bg-white dark:bg-chatgpt-card hover:border-brand-500 dark:hover:border-emerald-500 text-left transition-all hover:shadow-md group flex flex-col justify-between"
                >
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="p-2 rounded-xl bg-gray-50 dark:bg-chatgpt-main group-hover:scale-110 transition-transform">
                      {item.icon}
                    </div>
                    <span className="font-semibold text-sm text-gray-900 dark:text-white">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                    {item.prompt}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Conversation Message Stream */
          <div className="divide-y divide-gray-100 dark:divide-chatgpt-border/30 pb-6">
            {messages.map((msg, idx) => (
              <MessageItem
                key={msg._id || idx}
                message={msg}
                isLast={idx === messages.length - 1}
                onRegenerate={regenerateResponse}
              />
            ))}

            {/* Live Typing Animation Indicator */}
            {isTyping && (
              <div className="py-5 px-4 md:px-6 bg-gray-50/70 dark:bg-chatgpt-card/40 border-b border-gray-100 dark:border-chatgpt-border/40">
                <div className="max-w-3xl mx-auto flex items-center space-x-4">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-xs">
                    <Bot className="w-5 h-5 animate-pulse" />
                  </div>
                  <div className="flex items-center space-x-1.5 text-brand-600 dark:text-emerald-400 font-semibold text-sm">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                    <span className="text-xs text-gray-400 ml-2 font-mono">Generating response & media...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Floating Bottom Input */}
      <InputBox
        onOpenUpload={onOpenUpload}
        onOpenVoice={onOpenVoice}
        onOpenVoiceAssistant={onOpenVoiceAssistant}
        onOpenImageStudio={onOpenImageStudio}
        onOpenVideoStudio={onOpenVideoStudio}
      />
    </div>
  );
};
