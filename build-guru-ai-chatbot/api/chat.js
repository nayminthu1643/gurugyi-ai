import { GoogleGenerativeAI } from "@google/generative-ai";
import { getConfig, addHistory, isBlocked } from "./store.js";

export default async function handler(req, res) {
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  if (isBlocked(ip)) {
    return res.status(403).json({ error: 'Access denied. You have been blocked.' });
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const config = getConfig();
    const apiKey = config.apiKey || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: 'API Key not configured. Please set it in Admin Panel.' });
    }

    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Construct chat history for Gemini
    // Gemini expects { role: "user" | "model", parts: [{ text: "..." }] }
    const chatHistory = history ? history.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    })) : [];

    const chat = model.startChat({
      history: [
        {
          role: "user",
          parts: [{ text: `System Instruction: ${config.systemPrompt}` }],
        },
        {
            role: "model",
            parts: [{ text: "Understood. I am ready to assist." }]
        },
        ...chatHistory
      ],
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    const text = response.text();

    // Log to server history
    addHistory({ role: 'user', content: message });
    addHistory({ role: 'assistant', content: text });

    return res.status(200).json({ response: text });

  } catch (error) {
    console.error("Gemini API Error:", error);
    return res.status(500).json({ error: 'Failed to communicate with AI', details: error.message });
  }
}
