const fs = require('fs');
const path = require('path');
const Document = require('../models/Document');
const ChatHistory = require('../models/ChatHistory');
const pdfService = require('../services/pdfService');
const embeddingService = require('../services/embeddingService');

const uploadDocument = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please upload a PDF file' });
  }

  try {
    console.log(`Processing uploaded document: ${req.file.originalname}`);
    const { text, pageCount } = await pdfService.extractText(req.file.path);

    if (!text || !text.trim()) {
      throw new Error('PDF has no extractable text');
    }

    const chunkDocs = await embeddingService.chunkText(text);
    if (!chunkDocs || chunkDocs.length === 0) {
      throw new Error('Failed to generate chunks from document');
    }

    const textStrings = chunkDocs.map((c) => c.text);
    const embeddings = await embeddingService.generateEmbeddings(textStrings);

    const chunks = chunkDocs.map((chunk, index) => ({
      text: chunk.text,
      pageNumber: chunk.pageNumber || 1,
      embedding: embeddings[index]
    }));

    const document = await Document.create({
      userId: req.user.id || req.user._id,
      filename: req.file.filename,
      originalName: req.file.originalname,
      fileSize: req.file.size,
      pageCount: pageCount || 1,
      chunks: chunks,
      status: 'ready'
    });

    console.log(`Document saved successfully with ID: ${document._id}`);
    return res.status(200).json({
      message: 'Document uploaded and processed successfully',
      document: {
        _id: document._id,
        id: document._id,
        originalName: document.originalName,
        fileSize: document.fileSize,
        pageCount: document.pageCount,
        status: document.status,
        createdAt: document.createdAt
      }
    });
  } catch (error) {
    console.error('Error processing document upload:', error.message);
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error('Failed to delete uploaded file after error:', cleanupError.message);
      }
    }
    return res.status(500).json({ message: error.message || 'Error processing document' });
  }
};

const getDocuments = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const documents = await Document.find({ userId })
      .select('-chunks')
      .sort({ createdAt: -1 });

    return res.status(200).json(documents);
  } catch (error) {
    console.error('getDocuments error:', error.message);
    return res.status(500).json({ message: error.message || 'Error fetching documents' });
  }
};

const getDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const currentUserId = (req.user.id || req.user._id).toString();
    if (document.userId.toString() !== currentUserId) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const docObj = document.toObject();
    if (docObj.chunks) {
      docObj.chunks = docObj.chunks.map((chunk) => ({
        _id: chunk._id,
        text: chunk.text,
        pageNumber: chunk.pageNumber
      }));
    }

    return res.status(200).json(docObj);
  } catch (error) {
    console.error('getDocument error:', error.message);
    return res.status(500).json({ message: error.message || 'Error fetching document' });
  }
};

const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const currentUserId = (req.user.id || req.user._id).toString();
    if (document.userId.toString() !== currentUserId) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const filePath = path.join(__dirname, '..', 'uploads', document.filename);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (fileErr) {
        console.error('Error removing document file from disk:', fileErr.message);
      }
    }

    await ChatHistory.deleteMany({ documentId: document._id });
    await Document.findByIdAndDelete(document._id);

    console.log(`Deleted document and chat history for ID: ${document._id}`);
    return res.status(200).json({ message: 'Document and associated data deleted successfully' });
  } catch (error) {
    console.error('deleteDocument error:', error.message);
    return res.status(500).json({ message: error.message || 'Error deleting document' });
  }
};

module.exports = {
  uploadDocument,
  getDocuments,
  getDocument,
  deleteDocument
};
