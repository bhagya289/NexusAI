import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useChat } from '../../context/ChatContext';

export const Toast = () => {
  const { toastMessage } = useChat();

  if (!toastMessage) return null;

  const { message, type } = toastMessage;

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
    error: <AlertCircle className="w-5 h-5 text-rose-500" />,
    info: <Info className="w-5 h-5 text-sky-500" />,
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-3 px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl animate-fadeIn">
      {icons[type] || icons.info}
      <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{message}</span>
    </div>
  );
};
