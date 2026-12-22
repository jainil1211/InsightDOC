const fs = require('fs');
const pdf = require('pdf-parse');

const extractText = async (filePath) => {
  try {
    console.log(`Reading PDF file from: ${filePath}`);
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdf(dataBuffer);
    console.log(`PDF parsed: ${data.numpages} pages`);
    return {
      text: data.text,
      pageCount: data.numpages
    };
  } catch (error) {
    console.error(`Error parsing PDF: ${error.message}`);
    throw new Error(`Failed to extract text from PDF: ${error.message}`);
  }
};

module.exports = {
  extractText
};
