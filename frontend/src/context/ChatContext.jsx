import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [attachedDocument, setAttachedDocument] = useState(null);
  const [activeView, setActiveView] = useState('chat'); // 'chat' | 'dashboard'
  const [toastMessage, setToastMessage] = useState(null);
  const [renameTarget, setRenameTarget] = useState(null);

  // Load conversations
  const fetchConversations = async (query = '') => {
    try {
      const res = await api.getConversations(query);
      if (res.success) {
        setConversations(res.conversations);
      }
    } catch (err) {
      console.warn('Failed to fetch conversations:', err.message);
    } finally {
      setLoadingConvs(false);
    }
  };

  useEffect(() => {
    fetchConversations(searchQuery);
  }, [searchQuery]);

  // Select conversation & load messages
  const selectConversation = async (conv) => {
    setActiveConversation(conv);
    setActiveView('chat');
    if (!conv) {
      setMessages([]);
      return;
    }
    setLoadingMessages(true);
    try {
      const res = await api.getMessages(conv._id);
      if (res.success) {
        setMessages(res.messages);
      }
    } catch (err) {
      console.warn('Failed to fetch messages:', err.message);
    } finally {
      setLoadingMessages(false);
    }
  };

  // Create new chat
  const createNewChat = () => {
    setActiveConversation(null);
    setMessages([]);
    setAttachedDocument(null);
    setActiveView('chat');
  };

  // Send message
  const sendMessage = async (text) => {
    if (!text || !text.trim() || isTyping) return;

    const userMsgText = text.trim();
    const tempUserMsg = {
      _id: 'temp_u_' + Date.now(),
      sender: 'user',
      text: userMsgText,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, tempUserMsg]);
    setIsTyping(true);

    try {
      const payload = {
        conversationId: activeConversation?._id,
        text: userMsgText,
        documentId: attachedDocument?.id || attachedDocument?._id,
      };

      const res = await api.sendMessage(payload);

      if (res.success) {
        if (!activeConversation || activeConversation._id !== res.conversation._id) {
          setActiveConversation(res.conversation);
          setConversations((prev) => [res.conversation, ...prev.filter((c) => c._id !== res.conversation._id)]);
        }

        // Replace temp message with server saved message & append AI response
        setMessages((prev) => [
          ...prev.filter((m) => m._id !== tempUserMsg._id),
          res.userMessage,
          res.aiMessage,
        ]);
      }
    } catch (err) {
      console.error('Send message failed:', err.message);
      showToast('Failed to send message: ' + err.message, 'error');
    } finally {
      setIsTyping(false);
      setAttachedDocument(null);
    }
  };

  // Regenerate last AI response
  const regenerateResponse = async () => {
    if (messages.length === 0 || isTyping) return;

    // Find last user message
    const lastUserMsg = [...messages].reverse().find((m) => m.sender === 'user');
    if (!lastUserMsg) return;

    // Remove trailing assistant message if present
    setMessages((prev) => {
      if (prev[prev.length - 1]?.sender === 'assistant') {
        return prev.slice(0, -1);
      }
      return prev;
    });

    setIsTyping(true);

    try {
      const res = await api.sendMessage({
        conversationId: activeConversation?._id,
        text: lastUserMsg.text,
      });

      if (res.success) {
        setMessages((prev) => [...prev, res.aiMessage]);
      }
    } catch (err) {
      showToast('Failed to regenerate response', 'error');
    } finally {
      setIsTyping(false);
    }
  };

  // Rename conversation
  const handleRename = async (id, newTitle) => {
    try {
      const res = await api.renameConversation(id, newTitle);
      if (res.success) {
        setConversations((prev) =>
          prev.map((c) => (c._id === id ? { ...c, title: newTitle } : c))
        );
        if (activeConversation && activeConversation._id === id) {
          setActiveConversation((prev) => ({ ...prev, title: newTitle }));
        }
        showToast('Chat renamed successfully', 'success');
      }
    } catch (err) {
      showToast('Failed to rename chat', 'error');
    }
  };

  // Pin conversation
  const togglePin = async (id) => {
    try {
      const res = await api.togglePinConversation(id);
      if (res.success) {
        fetchConversations(searchQuery);
      }
    } catch (err) {
      showToast('Failed to pin chat', 'error');
    }
  };

  // Delete conversation
  const handleDelete = async (id) => {
    try {
      const res = await api.deleteConversation(id);
      if (res.success) {
        setConversations((prev) => prev.filter((c) => c._id !== id));
        if (activeConversation && activeConversation._id === id) {
          createNewChat();
        }
        showToast('Conversation deleted', 'info');
      }
    } catch (err) {
      showToast('Failed to delete conversation', 'error');
    }
  };

  // Toast notification helper
  const showToast = (message, type = 'info') => {
    setToastMessage({ message, type, id: Date.now() });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversation,
        messages,
        loadingConvs,
        loadingMessages,
        isTyping,
        searchQuery,
        setSearchQuery,
        attachedDocument,
        setAttachedDocument,
        activeView,
        setActiveView,
        toastMessage,
        renameTarget,
        setRenameTarget,
        selectConversation,
        createNewChat,
        sendMessage,
        regenerateResponse,
        handleRename,
        togglePin,
        handleDelete,
        showToast,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
