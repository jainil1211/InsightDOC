const { RecursiveCharacterTextSplitter } = require('@langchain/textsplitters');
const { GoogleGenerativeAIEmbeddings } = require('@langchain/google-genai');

const chunkText = async (text) => {
  try {
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200
    });
    const docs = await splitter.createDocuments([text]);
    console.log(`Generated ${docs.length} chunks`);
    return docs.map((doc) => ({
      text: doc.pageContent,
      pageNumber: 1
    }));
  } catch (error) {
    console.error('Error chunking text:', error.message);
    throw new Error(`Failed to chunk text: ${error.message}`);
  }
};

const generateEmbeddings = async (textChunks) => {
  try {
    console.log(`Generating embeddings for ${textChunks.length} chunks...`);
    const embeddings = new GoogleGenerativeAIEmbeddings({
      model: 'gemini-embedding-001',
      apiKey: process.env.GEMINI_API_KEY
    });
    const vectors = await embeddings.embedDocuments(textChunks);
    console.log(`Embeddings generated for ${vectors.length} chunks`);
    return vectors;
  } catch (error) {
    console.error('Error generating embeddings:', error.message);
    throw new Error(`Failed to generate embeddings: ${error.message}`);
  }
};

const generateQueryEmbedding = async (query) => {
  try {
    console.log(`Generating query embedding for: "${query.substring(0, 50)}..."`);
    const embeddings = new GoogleGenerativeAIEmbeddings({
      model: 'gemini-embedding-001',
      apiKey: process.env.GEMINI_API_KEY
    });
    const vector = await embeddings.embedQuery(query);
    return vector;
  } catch (error) {
    console.error('Error generating query embedding:', error.message);
    throw new Error(`Failed to generate query embedding: ${error.message}`);
  }
};

module.exports = {
  chunkText,
  generateEmbeddings,
  generateQueryEmbedding
};
