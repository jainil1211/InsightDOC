const { ChatGoogleGenerativeAI } = require('@langchain/google-genai');
const { generateQueryEmbedding } = require('./embeddingService');
const cosineSimilarity = require('../utils/cosineSimilarity');

const searchRelevantChunks = async (query, documentChunks, topK = 3) => {
  try {
    if (!documentChunks || documentChunks.length === 0) {
      return [];
    }

    const queryEmbedding = await generateQueryEmbedding(query);

    const scoredChunks = documentChunks.map((chunk) => {
      const score = cosineSimilarity(queryEmbedding, chunk.embedding || []);
      return {
        text: chunk.text,
        pageNumber: chunk.pageNumber || 1,
        score: score
      };
    });

    scoredChunks.sort((a, b) => b.score - a.score);
    const topChunks = scoredChunks.slice(0, topK);
    console.log(`Top ${topChunks.length} relevant chunks retrieved (highest score: ${topChunks[0] ? topChunks[0].score.toFixed(4) : 0})`);
    return topChunks;
  } catch (error) {
    console.error('Error searching relevant chunks:', error.message);
    throw new Error(`Failed to search relevant chunks: ${error.message}`);
  }
};

const generateAnswer = async (question, relevantChunks, chatHistory = []) => {
  try {
    const model = 'gemini-3.5-flash-lite';
    console.log(`Using Gemini model: ${model}`);
    const llm = new ChatGoogleGenerativeAI({
      model,
      temperature: 0.3,
      apiKey: process.env.GEMINI_API_KEY,
      maxRetries: 1
    });

    let contextSection = '';
    if (relevantChunks && relevantChunks.length > 0) {
      contextSection = relevantChunks
        .map(
          (chunk, index) =>
            `[Context Chunk ${index + 1}] (Page ${chunk.pageNumber || 1}):\n${chunk.text}`
        )
        .join('\n\n');
    } else {
      contextSection = 'No relevant context found in document.';
    }

    let historySection = '';
    if (chatHistory && chatHistory.length > 0) {
      const recent = chatHistory.slice(-4);
      historySection = `\nRecent Conversation History:\n` +
        recent.map((msg) => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`).join('\n') +
        '\n';
    }

    const prompt = `You are InsightDOC, a document assistant. Answer ONLY from the document context. If the answer is not present, say so clearly. Be concise and use Markdown for lists or emphasis.

Document Context:
${contextSection}
${historySection}
User Question: ${question}

Answer:`;

    console.log(`Invoking Gemini LLM for question: "${question.substring(0, 50)}..."`);
    const response = await llm.invoke(prompt);

    const content = typeof response.content === 'string'
      ? response.content
      : JSON.stringify(response.content);

    return content;
  } catch (error) {
    console.error('Error generating answer:', error.message);
    throw new Error(`Failed to generate answer: ${error.message}`);
  }
};

module.exports = {
  searchRelevantChunks,
  generateAnswer
};
