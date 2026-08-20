import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Bot,
  User,
  Copy,
  Check,
  Volume2,
  VolumeX,
  RotateCw,
  FileText,
  Download,
  Image as ImageIcon,
  Film,
  Play,
  Pause,
  ExternalLink,
} from 'lucide-react';
import { useChat } from '../../context/ChatContext';

export const MessageItem = ({ message, isLast, onRegenerate }) => {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const { isTyping } = useChat();

  const isUser = message.sender === 'user';
  const hasMedia = message.media && message.media.mediaType && message.media.mediaType !== 'none';

  // Copy entire message text
  const handleCopyMessage = () => {
    navigator.clipboard.writeText(message.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Text-to-Speech audio toggle
  const toggleSpeech = () => {
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      } else {
        window.speechSynthesis.cancel();
        const plainText = message.text.replace(/[#*`_~>[\]()]/g, '');
        const utterance = new SpeechSynthesisUtterance(plainText);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  return (
    <div
      className={`py-5 px-4 md:px-6 transition-colors border-b border-gray-100 dark:border-chatgpt-border/40 ${
        isUser
          ? 'bg-transparent'
          : 'bg-gray-50/70 dark:bg-chatgpt-card/40'
      }`}
    >
      <div className="max-w-3xl mx-auto flex items-start space-x-3 md:space-x-4">
        {/* Avatar Icon */}
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-white shadow-xs ${
            isUser
              ? 'bg-gradient-to-tr from-purple-600 to-indigo-600'
              : 'bg-gradient-to-tr from-emerald-500 to-teal-600'
          }`}
        >
          {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
        </div>

        {/* Content Container */}
        <div className="flex-1 overflow-hidden">
          {/* Sender & Timestamp */}
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-gray-900 dark:text-white">
              {isUser ? 'You' : 'NexusAI'}
            </span>
            <span className="text-[10px] text-gray-400">
              {message.createdAt ? new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
            </span>
          </div>

          {/* Document Sources Indicator */}
          {message.sources && message.sources.length > 0 && (
            <div className="mb-3 flex items-center space-x-2 px-3 py-1.5 bg-brand-50/60 dark:bg-emerald-950/30 border border-brand-200 dark:border-emerald-800/40 rounded-lg text-xs text-brand-700 dark:text-emerald-300">
              <FileText className="w-3.5 h-3.5 flex-shrink-0 text-brand-600 dark:text-emerald-400" />
              <span className="font-medium truncate">RAG Source: {message.sources[0].fileName}</span>
            </div>
          )}

          {/* Markdown Text Render */}
          <div className="markdown-content text-sm text-gray-800 dark:text-gray-200">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ node, inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  const codeString = String(children).replace(/\n$/, '');

                  if (!inline && match) {
                    return <CodeBlock language={match[1]} code={codeString} />;
                  }

                  return (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  );
                },
              }}
            >
              {message.text}
            </ReactMarkdown>
          </div>

          {/* AI Generated Media Display (Image / Video Cards) */}
          {hasMedia && (
            <div className="mt-4">
              {message.media.mediaType === 'image' && (
                <MediaImageCard media={message.media} />
              )}
              {message.media.mediaType === 'video' && (
                <MediaVideoCard media={message.media} />
              )}
            </div>
          )}

          {/* Action Toolbar for AI responses */}
          {!isUser && (
            <div className="mt-3 pt-2 flex items-center space-x-3 text-gray-400 border-t border-gray-100 dark:border-chatgpt-border/30">
              <button
                onClick={handleCopyMessage}
                className="flex items-center space-x-1 text-xs hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                title="Copy Response"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                onClick={toggleSpeech}
                className={`flex items-center space-x-1 text-xs transition-colors ${
                  isSpeaking ? 'text-brand-600 dark:text-emerald-400 font-semibold' : 'hover:text-gray-700 dark:hover:text-gray-200'
                }`}
                title="Listen to response"
              >
                {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
              </button>

              {isLast && !isTyping && (
                <button
                  onClick={onRegenerate}
                  className="flex items-center space-x-1 text-xs hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  title="Regenerate response"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Regenerate</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Component for rendering AI Image Cards
const MediaImageCard = ({ media }) => {
  return (
    <div className="rounded-2xl overflow-hidden border border-gray-200 dark:border-chatgpt-border bg-gray-900 shadow-lg my-3 max-w-xl group relative">
      <div className="relative aspect-video bg-gray-950 flex items-center justify-center overflow-hidden">
        <img
          src={media.url}
          alt={media.prompt}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            // Fallback artwork placeholder if remote image stream is blocked
            e.target.src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
          <p className="text-white text-xs font-medium line-clamp-2">{media.prompt}</p>
        </div>
      </div>

      <div className="p-3 bg-gray-800 text-gray-200 flex items-center justify-between text-xs border-t border-gray-700">
        <div className="flex items-center space-x-2">
          <ImageIcon className="w-4 h-4 text-purple-400" />
          <span className="font-semibold">{media.style || 'Photorealistic AI Art'}</span>
          <span className="px-1.5 py-0.5 rounded bg-gray-700 text-[10px] text-gray-300">
            {media.aspectRatio || '16:9'}
          </span>
        </div>
        <a
          href={media.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download</span>
        </a>
      </div>
    </div>
  );
};

// Component for rendering AI Video Player Cards
const MediaVideoCard = ({ media }) => {
  return (
    <div className="rounded-2xl overflow-hidden border border-gray-200 dark:border-chatgpt-border bg-gray-900 shadow-lg my-3 max-w-xl group">
      <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
        <video
          src={media.url}
          controls
          loop
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover"
        >
          Your browser does not support HTML5 video playback.
        </video>
      </div>

      <div className="p-3 bg-gray-800 text-gray-200 flex items-center justify-between text-xs border-t border-gray-700">
        <div className="flex items-center space-x-2">
          <Film className="w-4 h-4 text-rose-400" />
          <span className="font-semibold">{media.style || 'Cinematic AI Video'}</span>
          <span className="px-1.5 py-0.5 rounded bg-gray-700 text-[10px] text-gray-300">
            60 FPS MP4
          </span>
        </div>
        <a
          href={media.url}
          target="_blank"
          download="ai-video-creation.mp4"
          className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Save Video</span>
        </a>
      </div>
    </div>
  );
};

// Sub-component to render Code Blocks with Copy button
const CodeBlock = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="code-block-wrapper">
      <div className="code-block-header">
        <span>{language}</span>
        <button
          onClick={copyCode}
          className="flex items-center space-x-1 hover:text-white transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>
      <pre className="code-block-body">
        <code>{code}</code>
      </pre>
    </div>
  );
};
