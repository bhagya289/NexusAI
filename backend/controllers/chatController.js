const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Document = require('../models/Document');
const { generateAIResponse, generateImage, generateVideo } = require('../services/aiService');

// In-Memory store fallback
const memConversations = [];
const memMessages = [];

// Helper to auto-generate conversation title from first user prompt
function generateTitleFromPrompt(prompt) {
  if (!prompt) return 'New Chat';
  const clean = prompt.trim().replace(/[^\w\s]/gi, '');
  const words = clean.split(/\s+/).slice(0, 5);
  const title = words.join(' ');
  return title.charAt(0).toUpperCase() + title.slice(1) || 'New Chat';
}

// @desc    Get all user conversations
// @route   GET /api/chat/conversations
exports.getConversations = async (req, res) => {
  try {
    const userId = req.user.id;
    const { search } = req.query;

    try {
      let query = { userId };
      if (search && search.trim()) {
        query.title = { $regex: search.trim(), $options: 'i' };
      }

      const conversations = await Conversation.find(query)
        .populate('documents', 'originalName filename fileSize')
        .sort({ pinned: -1, updatedAt: -1 });

      return res.json({ success: true, conversations });
    } catch (dbErr) {
      // Memory Fallback
      let userConvs = memConversations.filter((c) => c.userId === userId);
      if (search && search.trim()) {
        const q = search.trim().toLowerCase();
        userConvs = userConvs.filter((c) => c.title.toLowerCase().includes(q));
      }
      userConvs.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || new Date(b.updatedAt) - new Date(a.updatedAt));
      return res.json({ success: true, conversations: userConvs });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new conversation
// @route   POST /api/chat/conversations
exports.createConversation = async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, documentIds } = req.body;

    try {
      const conv = await Conversation.create({
        userId,
        title: title || 'New Chat',
        documents: documentIds || [],
      });

      return res.status(201).json({ success: true, conversation: conv });
    } catch (dbErr) {
      const newConv = {
        _id: 'conv_' + Date.now(),
        userId,
        title: title || 'New Chat',
        pinned: false,
        documents: documentIds || [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      memConversations.push(newConv);
      return res.status(201).json({ success: true, conversation: newConv });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get messages for a conversation
// @route   GET /api/chat/conversations/:id/messages
exports.getMessages = async (req, res) => {
  try {
    const { id } = req.params;

    try {
      const messages = await Message.find({ conversationId: id }).sort({ createdAt: 1 });
      return res.json({ success: true, messages });
    } catch (dbErr) {
      const msgs = memMessages.filter((m) => m.conversationId === id);
      return res.json({ success: true, messages: msgs });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Send a message & receive AI response (supporting Text, Image & Video creation)
// @route   POST /api/chat/send
exports.sendMessage = async (req, res) => {
  try {
    const userId = req.user.id;
    let { conversationId, text, documentId } = req.body;

    if (!text || text.trim() === '') {
      return res.status(400).json({ success: false, message: 'Message text is required' });
    }

    let conversation = null;
    let isDbOnline = true;

    try {
      if (conversationId) {
        conversation = await Conversation.findById(conversationId);
      }
      if (!conversation) {
        conversation = await Conversation.create({
          userId,
          title: generateTitleFromPrompt(text),
          documents: documentId ? [documentId] : [],
        });
        conversationId = conversation._id;
      } else {
        if (documentId && !conversation.documents.includes(documentId)) {
          conversation.documents.push(documentId);
        }
        if (conversation.title === 'New Chat') {
          conversation.title = generateTitleFromPrompt(text);
        }
        conversation.lastMessageAt = new Date();
        await conversation.save();
      }
    } catch (dbErr) {
      isDbOnline = false;
      if (conversationId) {
        conversation = memConversations.find((c) => c._id === conversationId);
      }
      if (!conversation) {
        conversationId = 'conv_' + Date.now();
        conversation = {
          _id: conversationId,
          userId,
          title: generateTitleFromPrompt(text),
          pinned: false,
          documents: documentId ? [documentId] : [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        memConversations.push(conversation);
      } else {
        if (documentId && !conversation.documents.includes(documentId)) {
          conversation.documents.push(documentId);
        }
        if (conversation.title === 'New Chat') {
          conversation.title = generateTitleFromPrompt(text);
        }
        conversation.updatedAt = new Date();
      }
    }

    // Load Document Context for RAG if present
    const documentContexts = [];
    if (conversation.documents && conversation.documents.length > 0) {
      if (isDbOnline) {
        try {
          const docs = await Document.find({ _id: { $in: conversation.documents } });
          docs.forEach((d) => {
            documentContexts.push({ filename: d.originalName, text: d.extractedText });
          });
        } catch (e) {}
      }
    }

    // Save User Message
    let userMsg = null;
    if (isDbOnline) {
      userMsg = await Message.create({
        conversationId,
        sender: 'user',
        text,
      });
    } else {
      userMsg = {
        _id: 'msg_u_' + Date.now(),
        conversationId,
        sender: 'user',
        text,
        createdAt: new Date(),
      };
      memMessages.push(userMsg);
    }

    // Fetch conversation history for prompt context
    let history = [];
    if (isDbOnline) {
      try {
        const prevMsgs = await Message.find({ conversationId }).sort({ createdAt: 1 }).limit(10);
        history = prevMsgs.map((m) => ({ sender: m.sender, text: m.text }));
      } catch (e) {}
    } else {
      history = memMessages.filter((m) => m.conversationId === conversationId).map((m) => ({ sender: m.sender, text: m.text }));
    }

    // Generate AI response
    const aiResult = await generateAIResponse(text, history, documentContexts);

    // Save Assistant Message with Media (if image/video created)
    let aiMsg = null;
    if (isDbOnline) {
      aiMsg = await Message.create({
        conversationId,
        sender: 'assistant',
        text: aiResult.text,
        sources: aiResult.sources,
        media: aiResult.media || { mediaType: 'none' },
        tokensUsed: aiResult.tokensUsed,
      });
    } else {
      aiMsg = {
        _id: 'msg_a_' + Date.now(),
        conversationId,
        sender: 'assistant',
        text: aiResult.text,
        sources: aiResult.sources,
        media: aiResult.media || { mediaType: 'none' },
        tokensUsed: aiResult.tokensUsed,
        createdAt: new Date(),
      };
      memMessages.push(aiMsg);
    }

    return res.json({
      success: true,
      conversation,
      userMessage: userMsg,
      aiMessage: aiMsg,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Rename a conversation
// @route   PUT /api/chat/conversations/:id/rename
exports.renameConversation = async (req, res) => {
  try {
    const { id } = req.params;
    const { title } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }

    try {
      const conv = await Conversation.findByIdAndUpdate(id, { title: title.trim() }, { new: true });
      return res.json({ success: true, conversation: conv });
    } catch (dbErr) {
      const conv = memConversations.find((c) => c._id === id);
      if (conv) {
        conv.title = title.trim();
        conv.updatedAt = new Date();
      }
      return res.json({ success: true, conversation: conv });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a conversation
// @route   DELETE /api/chat/conversations/:id
exports.deleteConversation = async (req, res) => {
  try {
    const { id } = req.params;

    try {
      await Conversation.findByIdAndDelete(id);
      await Message.deleteMany({ conversationId: id });
    } catch (dbErr) {
      const convIdx = memConversations.findIndex((c) => c._id === id);
      if (convIdx !== -1) memConversations.splice(convIdx, 1);
      const newMsgs = memMessages.filter((m) => m.conversationId !== id);
      memMessages.length = 0;
      memMessages.push(...newMsgs);
    }

    return res.json({ success: true, message: 'Conversation deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Pin/Unpin conversation
// @route   PUT /api/chat/conversations/:id/pin
exports.togglePinConversation = async (req, res) => {
  try {
    const { id } = req.params;

    try {
      const conv = await Conversation.findById(id);
      if (!conv) return res.status(404).json({ success: false, message: 'Conversation not found' });

      conv.pinned = !conv.pinned;
      await conv.save();
      return res.json({ success: true, conversation: conv });
    } catch (dbErr) {
      const conv = memConversations.find((c) => c._id === id);
      if (conv) conv.pinned = !conv.pinned;
      return res.json({ success: true, conversation: conv });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
