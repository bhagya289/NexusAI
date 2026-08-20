import React, { useState, useEffect } from 'react';
import { Edit2, X, Check } from 'lucide-react';
import { useChat } from '../../context/ChatContext';

export const RenameModal = () => {
  const { renameTarget, setRenameTarget, handleRename } = useChat();
  const [title, setTitle] = useState('');

  useEffect(() => {
    if (renameTarget) {
      setTitle(renameTarget.title || '');
    }
  }, [renameTarget]);

  if (!renameTarget) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (title.trim()) {
      handleRename(renameTarget._id, title.trim());
      setRenameTarget(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-sm bg-white dark:bg-chatgpt-card border border-gray-200 dark:border-chatgpt-border rounded-2xl p-5 shadow-2xl relative">
        <button
          onClick={() => setRenameTarget(null)}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 dark:hover:text-white p-1 rounded-lg"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-2 mb-4">
          <Edit2 className="w-4 h-4 text-brand-600 dark:text-emerald-400" />
          <h3 className="font-heading font-bold text-base text-gray-900 dark:text-white">
            Rename Conversation
          </h3>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              New Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. React 19 Architecture"
              autoFocus
              className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-chatgpt-main text-gray-900 dark:text-gray-100 rounded-xl border border-gray-300 dark:border-chatgpt-border focus:outline-none focus:border-brand-500 dark:focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <button
              type="button"
              onClick={() => setRenameTarget(null)}
              className="flex-1 py-2 rounded-xl border border-gray-300 dark:border-chatgpt-border text-gray-700 dark:text-gray-300 text-xs font-semibold hover:bg-gray-100 dark:hover:bg-chatgpt-sidebarHover"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="flex-1 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-md flex items-center justify-center space-x-1"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
