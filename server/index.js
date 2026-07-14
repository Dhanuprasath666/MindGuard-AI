require("dotenv").config();
const express = require("express");
const cors = require("cors");
const Sentiment = require("sentiment");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 5000;
const rawGroqApiKey = (process.env.GROQ_API_KEY || "").trim();
const GROQ_API_KEY = /^gsk_[A-Za-z0-9]+$/.test(rawGroqApiKey) ? rawGroqApiKey : "";
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

const sentiment = new Sentiment();

if (!GROQ_API_KEY) {
  console.error("GROQ_API_KEY is missing or invalid. Set a real Groq key in server/.env to start the server.");
  process.exit(1);
}

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("MindGuard AI server is running!");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    service: "MindGuard AI",
    timestamp: new Date().toISOString()
  });
});

// Groq AI chat completion
async function getAIResponse(userMessage, history = []) {
  const systemPrompt = `You are MindGuard AI, a compassionate mental wellness companion for students.
Guidelines:
- Be specific and personalized, not generic ("that's tough", "I understand").
- Offer practical, actionable suggestions when appropriate.
- Validate emotions without being repetitive.
- Keep responses between 50-120 words.
- Ask a thoughtful follow-up question when relevant.
- Never diagnose or replace professional help; if someone mentions self-harm or crisis, gently point them to a crisis helpline.`;

  const uniqueHistory = [];
  const seen = new Set();
  history.forEach((msg) => {
    const key = `${msg.role}:${msg.content}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueHistory.push(msg);
    }
  });

  const chatMessages = [
    { role: "system", content: systemPrompt },
    ...uniqueHistory.slice(-6),
    { role: "user", content: userMessage }
  ];

  try {
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: GROQ_MODEL,
        messages: chatMessages,
        max_tokens: 250,
        temperature: 0.8,
        top_p: 0.9
      },
      {
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        timeout: 15000
      }
    );

    return response.data.choices[0].message.content.trim().replace(/\s+/g, " ");
  } catch (error) {
    const details = error.response?.data || error.message;
    console.error("Groq AI error:", details);
    throw new Error(
      typeof details === "string"
        ? details
        : details?.error?.message || "Groq request failed"
    );
  }
}

// Mood scoring
function analyzeMood(text) {
  const { score } = sentiment.analyze(text);
  return Math.max(-5, Math.min(5, score));
}

// Main chat endpoint
app.post("/api/message", async (req, res) => {
  const userMessage = req.body.message;
  const history = req.body.history || [];

  if (!userMessage || typeof userMessage !== "string") {
    return res.status(400).json({ error: "Invalid input" });
  }

  const mood = analyzeMood(userMessage);

  try {
    const reply = await getAIResponse(userMessage, history);
    res.json({ reply, mood });
  } catch (error) {
    console.error("Server error:", error.message);
    res.status(502).json({ error: error.message || "Groq request failed" });
  }
});

app.listen(PORT, () => {
  console.log(`MindGuard AI server running on http://localhost:${PORT}`);
  console.log("Groq AI enabled");
});
