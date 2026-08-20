const API_BASE = '/api';

// Helper for HTTP requests
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('nexus_token');

  const headers = {
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (err) {
    // If backend server is unreachable (e.g. static preview mode), use local client fallback
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      console.warn(`[Client API Warning] Backend server unreachable at ${endpoint}. Using local state fallback.`);
      return handleClientFallback(endpoint, options);
    }
    throw err;
  }
}

// Client-side fallback handler for seamless standalone demo preview
function handleClientFallback(endpoint, options) {
  if (endpoint.includes('/auth/login') || endpoint.includes('/auth/register')) {
    const user = { id: 'demo_user_1', name: 'Demo Developer', email: 'demo@example.com', theme: 'dark' };
    localStorage.setItem('nexus_token', 'demo_jwt_token_2026');
    return { success: true, token: 'demo_jwt_token_2026', user };
  }
  if (endpoint.includes('/auth/me')) {
    return { success: true, user: { id: 'demo_user_1', name: 'Demo Developer', email: 'demo@example.com', theme: 'dark' } };
  }
  if (endpoint.includes('/chat/conversations') && options.method === 'GET') {
    const stored = JSON.parse(localStorage.getItem('nexus_conversations') || '[]');
    if (stored.length === 0) {
      const defaultConvs = [
        { _id: 'conv_1', title: 'React 19 & Next.js Architecture', pinned: true, updatedAt: new Date().toISOString() },
        { _id: 'conv_2', title: 'MongoDB Indexing & Performance', pinned: false, updatedAt: new Date().toISOString() },
        { _id: 'conv_3', title: 'PDF RAG Integration Guide', pinned: false, updatedAt: new Date().toISOString() },
      ];
      localStorage.setItem('nexus_conversations', JSON.stringify(defaultConvs));
      return { success: true, conversations: defaultConvs };
    }
    return { success: true, conversations: stored };
  }
  if (endpoint.includes('/messages')) {
    return {
      success: true,
      messages: [
        { _id: 'm1', sender: 'user', text: 'What is NexusAI and how does it work?' },
        {
          _id: 'm2',
          sender: 'assistant',
          text: `### 🤖 NexusAI Overview\n\nNexusAI is a modern full-stack ChatGPT-style chatbot built with **React**, **Tailwind CSS**, **Node.js**, **Express**, and **MongoDB**.\n\nKey features include:\n- 📄 **Document RAG Q&A**: Upload PDFs and ask context-aware questions.\n- 🎙️ **Voice Recognition**: Dictate prompts using Web Speech API.\n- 🔊 **Text-to-Speech**: Listen to AI responses.\n- 📊 **Analytics Dashboard**: Real-time stats and metrics tracking.`,
        },
      ],
    };
  }
  if (endpoint.includes('/chat/send')) {
    const body = JSON.parse(options.body || '{}');
    const prompt = body.text || 'Hello';
    const convId = body.conversationId || 'conv_' + Date.now();
    return {
      success: true,
      conversation: { _id: convId, title: prompt.slice(0, 20), updatedAt: new Date().toISOString() },
      userMessage: { _id: 'u_' + Date.now(), conversationId: convId, sender: 'user', text: prompt },
      aiMessage: {
        _id: 'a_' + Date.now(),
        conversationId: convId,
        sender: 'assistant',
        text: `You asked: **"${prompt}"**.\n\nHere is a quick demonstration response!\n\n\`\`\`javascript\n// Demo code snippet\nconsole.log("NexusAI fallback engine running smoothly!");\n\`\`\``,
      },
    };
  }
  if (endpoint.includes('/dashboard/stats')) {
    return {
      success: true,
      stats: { totalConversations: 15, totalMessages: 64, totalDocuments: 4, totalTokens: 18900, averageMessagesPerChat: '4.3' },
      activityData: [
        { day: 'Mon', conversations: 4, messages: 18 },
        { day: 'Tue', conversations: 6, messages: 24 },
        { day: 'Wed', conversations: 3, messages: 12 },
        { day: 'Thu', conversations: 8, messages: 35 },
        { day: 'Fri', conversations: 5, messages: 20 },
        { day: 'Sat', conversations: 7, messages: 28 },
        { day: 'Sun', conversations: 4, messages: 16 },
      ],
    };
  }

  return { success: true };
}

export const api = {
  // Auth
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => request('/auth/me'),

  // Chat
  getConversations: (search = '') => request(`/chat/conversations${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  createConversation: (data = {}) => request('/chat/conversations', { method: 'POST', body: JSON.stringify(data) }),
  getMessages: (conversationId) => request(`/chat/conversations/${conversationId}/messages`),
  sendMessage: (data) => request('/chat/send', { method: 'POST', body: JSON.stringify(data) }),
  renameConversation: (id, title) => request(`/chat/conversations/${id}/rename`, { method: 'PUT', body: JSON.stringify({ title }) }),
  togglePinConversation: (id) => request(`/chat/conversations/${id}/pin`, { method: 'PUT' }),
  deleteConversation: (id) => request(`/chat/conversations/${id}`, { method: 'DELETE' }),

  // Documents
  uploadDocument: (formData) => request('/documents/upload', { method: 'POST', body: formData }),
  getDocuments: () => request('/documents'),

  // Dashboard
  getStats: () => request('/dashboard/stats'),
};
