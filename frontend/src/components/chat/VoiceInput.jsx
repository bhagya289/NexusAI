import React, { useState, useEffect } from 'react';
import { Mic, MicOff, X, Sparkles } from 'lucide-react';

export const VoiceInput = ({ isOpen, onClose, onTranscript }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcriptText, setTranscriptText] = useState('');
  const [recognitionInstance, setRecognitionInstance] = useState(null);

  useEffect(() => {
    if (isOpen) {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (event) => {
          let currentTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript;
          }
          setTranscriptText(currentTranscript);
        };

        recognition.onerror = (event) => {
          console.warn('Speech recognition error:', event.error);
          setIsListening(false);
        };

        recognition.onend = () => setIsListening(false);

        setRecognitionInstance(recognition);
        recognition.start();
      } else {
        setTranscriptText('Speech recognition is not supported in this browser. Please type your query.');
      }
    } else {
      if (recognitionInstance) {
        try {
          recognitionInstance.stop();
        } catch (e) {}
      }
      setIsListening(false);
      setTranscriptText('');
    }
  }, [isOpen]);

  const handleStopAndSubmit = () => {
    if (recognitionInstance) {
      try {
        recognitionInstance.stop();
      } catch (e) {}
    }
    if (transcriptText.trim()) {
      onTranscript(transcriptText.trim());
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-md bg-white dark:bg-chatgpt-card border border-gray-200 dark:border-chatgpt-border rounded-2xl p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 dark:hover:text-white p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-4">
          <div className="relative inline-flex items-center justify-center">
            {/* Pulsing visual animation */}
            {isListening && (
              <span className="absolute w-20 h-20 rounded-full bg-emerald-500/20 animate-ping" />
            )}
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center text-white transition-all shadow-lg ${
                isListening
                  ? 'bg-gradient-to-tr from-emerald-500 to-teal-600 scale-110'
                  : 'bg-gray-400'
              }`}
            >
              {isListening ? <Mic className="w-8 h-8" /> : <MicOff className="w-8 h-8" />}
            </div>
          </div>

          <div>
            <h3 className="font-heading font-bold text-lg text-gray-900 dark:text-white">
              {isListening ? 'Listening...' : 'Speech Dictation'}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Speak clearly into your microphone to dictate your prompt.
            </p>
          </div>

          {/* Transcript Preview Box */}
          <div className="min-h-[90px] p-3 bg-gray-50 dark:bg-chatgpt-main rounded-xl border border-gray-200 dark:border-chatgpt-border text-left text-sm text-gray-800 dark:text-gray-200 max-h-40 overflow-y-auto">
            {transcriptText || <span className="italic text-gray-400 text-xs">Waiting for speech...</span>}
          </div>

          <div className="flex items-center space-x-3 pt-2">
            <button
              onClick={onClose}
              className="flex-1 py-2 rounded-xl border border-gray-300 dark:border-chatgpt-border text-gray-700 dark:text-gray-300 text-xs font-semibold hover:bg-gray-100 dark:hover:bg-chatgpt-sidebarHover"
            >
              Cancel
            </button>
            <button
              onClick={handleStopAndSubmit}
              disabled={!transcriptText.trim()}
              className="flex-1 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-xs font-semibold shadow-md transition-all flex items-center justify-center space-x-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Use Transcript</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
