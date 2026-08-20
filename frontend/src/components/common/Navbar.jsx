import React from 'react';
import {
  Menu,
  MessageSquare,
  BarChart3,
  Bot,
  LogIn,
  LogOut,
  Sparkles,
  Radio,
  Image as ImageIcon,
  Film,
} from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';

export const Navbar = ({
  onToggleSidebar,
  onOpenVoiceAssistant,
  onOpenImageStudio,
  onOpenVideoStudio,
}) => {
  const { activeConversation, activeView, setActiveView } = useChat();
  const { user, openAuthModal, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 h-14 bg-white/80 dark:bg-chatgpt-main/80 backdrop-blur-md border-b border-gray-200 dark:border-chatgpt-border flex items-center justify-between px-3 md:px-4">
      {/* Left section: Mobile menu & Title */}
      <div className="flex items-center space-x-2 md:space-x-3">
        <button
          onClick={onToggleSidebar}
          className="md:hidden p-2 rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-chatgpt-sidebarHover transition-colors"
          aria-label="Open Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-emerald-500 flex items-center justify-center text-white shadow-md">
            <Bot className="w-5 h-5" />
          </div>
          <span className="font-heading font-bold text-lg text-gray-900 dark:text-white hidden sm:inline-block">
            Nexus<span className="text-brand-600 dark:text-emerald-400">AI</span>
          </span>
        </div>

        {activeConversation && activeView === 'chat' && (
          <div className="hidden xl:flex items-center space-x-2 pl-4 border-l border-gray-200 dark:border-chatgpt-border">
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-brand-50 dark:bg-emerald-950/40 text-brand-600 dark:text-emerald-400 border border-brand-200 dark:border-emerald-800/40">
              Active Chat
            </span>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate max-w-xs">
              {activeConversation.title}
            </span>
          </div>
        )}
      </div>

      {/* Center / Right section: Quick AI Media Creators & Controls */}
      <div className="flex items-center space-x-1.5 sm:space-x-2">
        {/* Quick Access Media Studio Buttons */}
        <button
          onClick={onOpenVoiceAssistant}
          className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-all shadow-xs"
          title="Hands-Free Conversational Voice Assistant Mode"
        >
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          <span className="hidden md:inline-block">Voice Assistant</span>
        </button>

        <button
          onClick={onOpenImageStudio}
          className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-400 border border-purple-500/30 text-xs font-semibold transition-all shadow-xs"
          title="AI Text-to-Image Creation Studio"
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span className="hidden md:inline-block">AI Image</span>
        </button>

        <button
          onClick={onOpenVideoStudio}
          className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-xs font-semibold transition-all shadow-xs"
          title="AI Text-to-Video Creation Studio"
        >
          <Film className="w-3.5 h-3.5" />
          <span className="hidden md:inline-block">AI Video</span>
        </button>

        {/* View Switcher: Chat vs Dashboard */}
        <div className="flex items-center p-1 bg-gray-100 dark:bg-chatgpt-card rounded-xl border border-gray-200 dark:border-chatgpt-border">
          <button
            onClick={() => setActiveView('chat')}
            className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'chat'
                ? 'bg-white dark:bg-chatgpt-main text-brand-600 dark:text-emerald-400 shadow-xs'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="hidden sm:inline-block">Chat</span>
          </button>

          <button
            onClick={() => setActiveView('dashboard')}
            className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'dashboard'
                ? 'bg-white dark:bg-chatgpt-main text-brand-600 dark:text-emerald-400 shadow-xs'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline-block">Stats</span>
          </button>
        </div>

        <ThemeToggle />

        {/* User Auth */}
        {user ? (
          <div className="flex items-center space-x-2 pl-2 border-l border-gray-200 dark:border-chatgpt-border">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300 hidden lg:inline-block max-w-[90px] truncate">
                {user.name}
              </span>
            </div>
            <button
              onClick={logout}
              className="p-1.5 text-gray-400 hover:text-rose-500 dark:hover:text-rose-400 transition-colors rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => openAuthModal('login')}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-brand-600 hover:bg-brand-700 text-white transition-all shadow-xs"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};
