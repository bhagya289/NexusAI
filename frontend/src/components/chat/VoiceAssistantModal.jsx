import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, X, Sparkles, Bot, ArrowRight, Radio } from 'lucide-react';
import { useChat } from '../../context/ChatContext';

export const VoiceAssistantModal = ({ isOpen, onClose }) => {
  const { sendMessage, messages, isTyping } = useChat();
  const [status, setStatus] = useState('idle'); // 'idle' | 'listening' | 'processing' | 'speaking'
  const [transcript, setTranscript] = useState('');
  const [lastAIResponse, setLastAIResponse] = useState('');
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  useEffect(() => {
    if (!isOpen) {
      stopAll();
      return;
    }

    startListening();

    return () => {
      stopAll();
    };
  }, [isOpen]);

  // Watch for new AI messages to speak out automatically in voice mode
  useEffect(() => {
    if (status === 'processing' && !isTyping && messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.sender === 'assistant') {
        setLastAIResponse(lastMsg.text);
        speakResponse(lastMsg.text);
      }
    }
  }, [messages, isTyping, status]);

  const stopAll = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setStatus('idle');
    setTranscript('');
  };

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setTranscript('Speech recognition is not supported in this browser.');
      return;
    }

    if (synthRef.current) {
      synthRef.current.cancel();
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setStatus('listening');
        setTranscript('');
      };

      recognition.onresult = (event) => {
        let current = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          current += event.results[i][0].transcript;
        }
        setTranscript(current);
      };

      recognition.onerror = (event) => {
        console.warn('Voice Assistant speech error:', event.error);
        setStatus('idle');
      };

      recognition.onend = () => {
        if (transcript.trim() && status === 'listening') {
          handleUserSpeech(transcript.trim());
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.warn('Speech recognition init error:', err.message);
    }
  };

  const handleUserSpeech = (speechText) => {
    setStatus('processing');
    sendMessage(speechText);
  };

  const speakResponse = (text) => {
    if (!('speechSynthesis' in window)) {
      startListening();
      return;
    }

    setStatus('speaking');
    const plainText = text.replace(/[#*`_~>[\]()]/g, '');
    const utterance = new SpeechSynthesisUtterance(plainText.slice(0, 400));
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onend = () => {
      // Automatically resume listening loop after AI finishes speaking!
      if (isOpen) {
        setTimeout(() => startListening(), 800);
      }
    };

    utterance.onerror = () => {
      if (isOpen) {
        setTimeout(() => startListening(), 800);
      }
    };

    synthRef.current.cancel();
    synthRef.current.speak(utterance);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-lg bg-gray-900 border border-gray-800 rounded-3xl p-8 shadow-2xl relative text-white text-center space-y-6">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 text-gray-400 hover:text-white rounded-full hover:bg-gray-800 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Header Badge */}
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
          <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
          <span>Hands-Free Conversational AI Assistant</span>
        </div>

        {/* Pulse Visualizer Center Orb */}
        <div className="relative flex items-center justify-center py-6">
          {status === 'listening' && (
            <>
              <div className="absolute w-36 h-36 rounded-full bg-emerald-500/20 animate-ping" />
              <div className="absolute w-48 h-48 rounded-full bg-emerald-500/10 animate-pulse" />
            </>
          )}
          {status === 'speaking' && (
            <>
              <div className="absolute w-36 h-36 rounded-full bg-indigo-500/30 animate-ping" />
              <div className="absolute w-48 h-48 rounded-full bg-indigo-500/15 animate-pulse" />
            </>
          )}
          {status === 'processing' && (
            <div className="absolute w-36 h-36 rounded-full bg-amber-500/20 animate-spin border-2 border-dashed border-amber-400" />
          )}

          <div
            className={`w-28 h-28 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 z-10 ${
              status === 'listening'
                ? 'bg-gradient-to-tr from-emerald-500 to-teal-400 scale-110 shadow-emerald-500/40'
                : status === 'speaking'
                ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 scale-110 shadow-indigo-500/40'
                : status === 'processing'
                ? 'bg-gradient-to-tr from-amber-500 to-orange-600 shadow-amber-500/40'
                : 'bg-gray-800'
            }`}
          >
            {status === 'speaking' ? (
              <Volume2 className="w-12 h-12 text-white animate-bounce" />
            ) : status === 'listening' ? (
              <Mic className="w-12 h-12 text-white animate-pulse" />
            ) : (
              <Bot className="w-12 h-12 text-white" />
            )}
          </div>
        </div>

        {/* Status Indicator */}
        <div>
          <h2 className="font-heading font-bold text-xl text-white">
            {status === 'listening' && 'Listening to your prompt...'}
            {status === 'processing' && 'NexusAI is thinking...'}
            {status === 'speaking' && 'Speaking AI Response...'}
            {status === 'idle' && 'Voice Assistant Ready'}
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Speak naturally. NexusAI will answer and listen automatically.
          </p>
        </div>

        {/* Live Speech / Response Box */}
        <div className="p-4 bg-gray-950/80 rounded-2xl border border-gray-800 min-h-[90px] text-left text-xs text-gray-300 overflow-y-auto max-h-36 leading-relaxed">
          {transcript && (
            <div className="mb-2">
              <span className="font-semibold text-emerald-400">You: </span>
              <span>"{transcript}"</span>
            </div>
          )}
          {lastAIResponse && (
            <div>
              <span className="font-semibold text-indigo-400">NexusAI: </span>
              <span>{lastAIResponse.slice(0, 250)}...</span>
            </div>
          )}
          {!transcript && !lastAIResponse && (
            <span className="italic text-gray-500">Say something like: "Explain Quantum Computing" or "Generate an image of a cyber cat"...</span>
          )}
        </div>

        {/* Bottom Control Bar */}
        <div className="flex items-center justify-center space-x-3 pt-2">
          {status === 'speaking' ? (
            <button
              onClick={() => {
                synthRef.current.cancel();
                startListening();
              }}
              className="px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg transition-all flex items-center space-x-2"
            >
              <Mic className="w-4 h-4" />
              <span>Interrupt & Speak</span>
            </button>
          ) : status === 'listening' ? (
            <button
              onClick={() => {
                if (transcript.trim()) handleUserSpeech(transcript.trim());
              }}
              disabled={!transcript.trim()}
              className="px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold shadow-lg transition-all flex items-center space-x-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Send Prompt</span>
            </button>
          ) : (
            <button
              onClick={startListening}
              className="px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg transition-all flex items-center space-x-2"
            >
              <Mic className="w-4 h-4" />
              <span>Start Listening</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
