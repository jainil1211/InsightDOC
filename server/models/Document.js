const mongoose = require('mongoose');

const chunkSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true
    },
    pageNumber: {
      type: Number,
      default: 1
    },
    embedding: {
      type: [Number],
      default: []
    }
  },
  { _id: true }
);

const documentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    filename: {
      type: String,
      required: true
    },
    originalName: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number
    },
    pageCount: {
      type: Number
    },
    chunks: [chunkSchema],
    status: {
      type: String,
      enum: ['processing', 'ready', 'error'],
      default: 'processing'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Document', documentSchema);
