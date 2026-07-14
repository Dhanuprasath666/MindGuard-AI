// Backend API base URL (change this if you deploy the server elsewhere)
const API_URL = "http://localhost:5000";

let chatHistory = [];

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ---------- Chat rendering ----------
function addMessage(text, type, mood = 0) {
  const chat = document.getElementById("chat");
  const msgDiv = document.createElement("div");
  msgDiv.className = `message ${type}`;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = type === "user" ? "🧑" : "🤖";

  const bubble = document.createElement("div");
  bubble.className = "bubble";

  let sticker = "";
  if (type === "bot") {
    if (mood > 0) sticker = " 😊";
    else if (mood < 0) sticker = " 😔";
    else sticker = " 🤖";
  }

  const formatted = escapeHtml(text)
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/(?:\r\n|\r|\n)/g, "<br>");

  bubble.innerHTML = type === "bot"
    ? `${formatted}<span style="font-size:1.2em;">${escapeHtml(sticker)}</span>`
    : formatted;

  if (type === "user") {
    msgDiv.appendChild(bubble);
    msgDiv.appendChild(avatar);
  } else {
    msgDiv.appendChild(avatar);
    msgDiv.appendChild(bubble);
  }

  chat.appendChild(msgDiv);
  chat.scrollTop = chat.scrollHeight;
}

// ---------- Sending messages ----------
window.sendMessage = async function () {
  const input = document.getElementById("userInput");
  const msg = input.value.trim();
  if (!msg) return;

  addMessage(msg, "user");
  chatHistory.push({ role: "user", content: msg });
  input.value = "";

  try {
    const response = await fetch(`${API_URL}/api/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: msg, history: chatHistory })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || "Groq request failed");
    }

    const data = await response.json();
    addMessage(data.reply, "bot", data.mood);
    chatHistory.push({ role: "assistant", content: data.reply });
  } catch (err) {
    console.error("Error:", err);
    alert(err.message || "Groq request failed");
  }
};

// ---------- Voice input ----------
window.startVoiceInput = function () {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Speech recognition isn't supported in this browser.");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.start();

  recognition.onresult = async (event) => {
    document.getElementById("userInput").value = event.results[0][0].transcript;
    await window.sendMessage();
  };

  recognition.onerror = (event) => {
    alert("Voice error: " + event.error);
  };
};

// ---------- Wiring ----------
document.addEventListener("DOMContentLoaded", () => {
  addMessage("Hi, I'm MindGuard AI. Tell me what's on your mind.", "bot");
  document.getElementById("userInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") window.sendMessage();
  });
});
