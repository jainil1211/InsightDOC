const mongoose = require('mongoose');

const sourceSchema = new mongoose.Schema(
  {
    pageNumber: {
      type: Number
    },
    score: {
      type: Number
    },
    text: {
      type: String
    }
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true
    },
    content: {
      type: String,
      required: true
    },
    sources: [sourceSchema],
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  { _id: true }
);

const chatHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true
    },
    messages: [messageSchema]
  },
  {
    timestamps: true
  }
);

chatHistorySchema.index({ userId: 1, documentId: 1 });

module.exports = mongoose.model('ChatHistory', chatHistorySchema);
