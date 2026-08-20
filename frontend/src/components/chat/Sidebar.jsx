import React from 'react';
import {
  Plus,
  Search,
  MessageSquare,
  Pin,
  Edit2,
  Trash2,
  X,
  FileText,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = ({ isOpen, onClose }) => {
  const {
    conversations,
    activeConversation,
    selectConversation,
    createNewChat,
    searchQuery,
    setSearchQuery,
    togglePin,
    setRenameTarget,
    handleDelete,
  } = useChat();

  const { user, openAuthModal } = useAuth();

  const pinnedConvs = conversations.filter((c) => c.pinned);
  const unpinnedConvs = conversations.filter((c) => !c.pinned);

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-72 bg-chatgpt-sidebar text-gray-200 flex flex-col transition-transform duration-300 ease-in-out border-r border-chatgpt-border ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Top Actions: New Chat & Close Mobile */}
        <div className="p-3 flex items-center justify-between gap-2 border-b border-chatgpt-border/60">
          <button
            onClick={() => {
              createNewChat();
              if (onClose) onClose();
            }}
            className="flex-1 flex items-center justify-between px-3 py-2.5 rounded-xl border border-chatgpt-border bg-chatgpt-card hover:bg-chatgpt-sidebarHover text-sm font-medium transition-all text-gray-100 group shadow-sm"
          >
            <div className="flex items-center space-x-2.5">
              <Plus className="w-4 h-4 text-emerald-400 group-hover:rotate-90 transition-transform duration-200" />
              <span>New Chat</span>
            </div>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono text-gray-400 bg-chatgpt-main rounded border border-chatgpt-border">
              ⌘K
            </kbd>
          </button>

          <button
            onClick={onClose}
            className="md:hidden p-2 text-gray-400 hover:text-white rounded-lg hover:bg-chatgpt-sidebarHover"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Conversations */}
        <div className="px-3 pt-3 pb-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chats..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-chatgpt-main text-gray-200 placeholder-gray-500 rounded-lg border border-chatgpt-border focus:outline-none focus:border-emerald-500 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white text-xs"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Conversations History List */}
        <div className="flex-1 overflow-y-auto px-2 py-2 space-y-4">
          {/* Pinned Chats */}
          {pinnedConvs.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-semibold text-gray-400 tracking-wider uppercase flex items-center space-x-1">
                <Pin className="w-3 h-3 text-amber-400" />
                <span>Pinned</span>
              </div>
              <div className="space-y-1">
                {pinnedConvs.map((conv) => (
                  <ChatItem
                    key={conv._id}
                    conv={conv}
                    isActive={activeConversation?._id === conv._id}
                    onSelect={() => {
                      selectConversation(conv);
                      if (onClose) onClose();
                    }}
                    onPin={() => togglePin(conv._id)}
                    onRename={() => setRenameTarget(conv)}
                    onDelete={() => handleDelete(conv._id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* All / Recent Chats */}
          <div>
            <div className="px-2 pb-1 text-[11px] font-semibold text-gray-400 tracking-wider uppercase">
              Recent Conversations
            </div>
            {unpinnedConvs.length === 0 && pinnedConvs.length === 0 ? (
              <div className="px-3 py-6 text-center text-xs text-gray-500">
                {searchQuery ? 'No matching chats found' : 'No conversations yet. Start a new chat above!'}
              </div>
            ) : (
              <div className="space-y-1">
                {unpinnedConvs.map((conv) => (
                  <ChatItem
                    key={conv._id}
                    conv={conv}
                    isActive={activeConversation?._id === conv._id}
                    onSelect={() => {
                      selectConversation(conv);
                      if (onClose) onClose();
                    }}
                    onPin={() => togglePin(conv._id)}
                    onRename={() => setRenameTarget(conv)}
                    onDelete={() => handleDelete(conv._id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Profile Footer */}
        <div className="p-3 border-t border-chatgpt-border bg-chatgpt-main/40 flex items-center justify-between">
          {user ? (
            <div className="flex items-center space-x-2.5 truncate">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs shadow">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-gray-100 truncate">{user.name}</p>
                <p className="text-[10px] text-gray-400 truncate">{user.email}</p>
              </div>
            </div>
          ) : (
            <button
              onClick={() => openAuthModal('login')}
              className="w-full flex items-center justify-center space-x-2 py-2 px-3 rounded-lg bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 border border-emerald-500/30 text-xs font-semibold transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sign In for Full Sync</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

// Sub-component for individual conversation item
const ChatItem = ({ conv, isActive, onSelect, onPin, onRename, onDelete }) => {
  return (
    <div
      onClick={onSelect}
      className={`group relative flex items-center justify-between px-3 py-2 rounded-xl text-xs cursor-pointer transition-all ${
        isActive
          ? 'bg-chatgpt-card text-white font-semibold shadow-sm border border-chatgpt-border'
          : 'text-gray-300 hover:bg-chatgpt-sidebarHover hover:text-white'
      }`}
    >
      <div className="flex items-center space-x-2.5 truncate pr-16">
        <MessageSquare className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-emerald-400' : 'text-gray-400'}`} />
        <span className="truncate">{conv.title}</span>
      </div>

      {/* Hover action bar */}
      <div className="absolute right-2 top-1/2 -translate-y-1/2 hidden group-hover:flex items-center space-x-1 bg-chatgpt-card/90 px-1 py-0.5 rounded-lg border border-chatgpt-border/80 backdrop-blur-xs">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPin();
          }}
          className={`p-1 hover:text-amber-400 transition-colors ${conv.pinned ? 'text-amber-400' : 'text-gray-400'}`}
          title={conv.pinned ? 'Unpin' : 'Pin'}
        >
          <Pin className="w-3 h-3" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRename();
          }}
          className="p-1 text-gray-400 hover:text-white transition-colors"
          title="Rename"
        >
          <Edit2 className="w-3 h-3" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="p-1 text-gray-400 hover:text-rose-400 transition-colors"
          title="Delete"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
