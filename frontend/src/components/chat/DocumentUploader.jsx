import React, { useState } from 'react';
import { Upload, FileText, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { api } from '../../services/api';
import { useChat } from '../../context/ChatContext';

export const DocumentUploader = ({ isOpen, onClose }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const { setAttachedDocument, showToast } = useChat();

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      if (selected.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      setFile(selected);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await api.uploadDocument(formData);

      if (res.success) {
        setAttachedDocument(res.document);
        showToast(`Document "${res.document.originalName}" attached!`, 'success');
        onClose();
        setFile(null);
      }
    } catch (err) {
      setError(err.message || 'Failed to upload and parse document');
    } finally {
      setUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-lg bg-white dark:bg-chatgpt-card border border-gray-200 dark:border-chatgpt-border rounded-2xl p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 dark:hover:text-white p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-emerald-950/40 text-brand-600 dark:text-emerald-400 flex items-center justify-center border border-brand-200 dark:border-emerald-800/40">
            <Upload className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-lg text-gray-900 dark:text-white">
              Upload Document for AI Q&A
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Upload a PDF or TXT file (Max 10MB). NexusAI will extract text for RAG search.
            </p>
          </div>
        </div>

        {/* Drag & Drop Area */}
        <label className="border-2 border-dashed border-gray-300 dark:border-chatgpt-border hover:border-brand-500 dark:hover:border-emerald-500 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors bg-gray-50/50 dark:bg-chatgpt-main/40 group">
          <input
            type="file"
            accept=".pdf,.txt,.md"
            onChange={handleFileChange}
            className="hidden"
          />
          <FileText className="w-10 h-10 text-gray-400 group-hover:text-brand-500 dark:group-hover:text-emerald-400 mb-2 transition-colors" />
          <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            {file ? file.name : 'Click to select or drag PDF file here'}
          </span>
          <span className="text-xs text-gray-400 mt-1">
            {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'PDF, TXT, MD up to 10MB'}
          </span>
        </label>

        {error && (
          <div className="mt-3 p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/40 rounded-xl flex items-center space-x-2 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center space-x-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-gray-300 dark:border-chatgpt-border text-gray-700 dark:text-gray-300 text-xs font-semibold hover:bg-gray-100 dark:hover:bg-chatgpt-sidebarHover"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-xs font-semibold shadow-md transition-all flex items-center justify-center space-x-2"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Extracting Text...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Attach to Chat</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
