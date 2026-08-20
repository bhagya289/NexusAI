const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
      index: true,
    },
    sender: {
      type: String,
      enum: ['user', 'assistant', 'system'],
      required: true,
    },
    text: {
      type: String,
      required: true,
    },
    sources: [
      {
        fileName: String,
        pageNumber: Number,
        snippet: String,
      },
    ],
    media: {
      mediaType: {
        type: String,
        enum: ['image', 'video', 'none'],
        default: 'none',
      },
      url: String,
      prompt: String,
      aspectRatio: String,
      style: String,
    },
    tokensUsed: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

messageSchema.index({ conversationId: 1, createdAt: 1 });

module.exports = mongoose.model('Message', messageSchema);
