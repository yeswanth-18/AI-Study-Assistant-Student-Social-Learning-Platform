const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const getAIResponse = async (prompt, systemInstruction = "You are a helpful AI study assistant. Help students learn, explain concepts clearly, assist with coding, and provide educational guidance.") => {
  const maxRetries = 3;
  let lastError;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
        }
      });

      return response.text;
    } catch (error) {
      console.error(`Gemini API Error (attempt ${attempt + 1}):`, error.message);
      lastError = error;
      
      // If it's a quota error or rate limit, fail fast so fallback can kick in
      if (error.message.includes('429') || error.message.toLowerCase().includes('quota')) {
        throw error;
      }

      // Exponential backoff for other errors: 2s, 4s
      if (attempt < maxRetries - 1) {
        const waitTime = 2000 * Math.pow(2, attempt);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }

  throw new Error(`Failed to fetch AI response after ${maxRetries} attempts: ${lastError.message}`);
};

module.exports = { getAIResponse };
