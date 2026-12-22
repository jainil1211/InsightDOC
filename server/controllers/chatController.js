const Document = require('../models/Document');
const ChatHistory = require('../models/ChatHistory');
const ragService = require('../services/ragService');

const askQuestion = async (req, res) => {
  try {
    const { documentId } = req.params;
    const { question } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({ message: 'Question is required' });
    }

    const document = await Document.findById(documentId);
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const currentUserId = (req.user.id || req.user._id).toString();
    if (document.userId.toString() !== currentUserId) {
      return res.status(404).json({ message: 'Document not found' });
    }

    if (document.status !== 'ready') {
      return res.status(400).json({ message: 'Document is still processing' });
    }

    let chatHistory = await ChatHistory.findOne({
      userId: req.user.id || req.user._id,
      documentId
    });

    if (!chatHistory) {
      chatHistory = new ChatHistory({
        userId: req.user.id || req.user._id,
        documentId,
        messages: []
      });
    }

    const recentMessages = chatHistory.messages.slice(-6);

    const relevantChunks = await ragService.searchRelevantChunks(question, document.chunks);
    const answer = await ragService.generateAnswer(question, relevantChunks, recentMessages);

    const sources = relevantChunks.map((c) => ({
      pageNumber: c.pageNumber || 1,
      score: c.score,
      text: c.text ? c.text.substring(0, 200) : ''
    }));

    chatHistory.messages.push({
      role: 'user',
      content: question,
      timestamp: new Date()
    });

    chatHistory.messages.push({
      role: 'assistant',
      content: answer,
      sources: sources,
      timestamp: new Date()
    });

    await chatHistory.save();

    return res.status(200).json({
      answer,
      sources
    });
  } catch (error) {
    console.error('askQuestion error:', error.message);
    return res.status(500).json({ message: error.message || 'Error processing question' });
  }
};

const getChatHistory = async (req, res) => {
  try {
    const { documentId } = req.params;
    const userId = req.user.id || req.user._id;

    const chatHistory = await ChatHistory.findOne({
      userId,
      documentId
    });

    if (!chatHistory) {
      return res.status(200).json([]);
    }

    return res.status(200).json(chatHistory.messages);
  } catch (error) {
    console.error('getChatHistory error:', error.message);
    return res.status(500).json({ message: error.message || 'Error fetching chat history' });
  }
};

module.exports = {
  askQuestion,
  getChatHistory
};
