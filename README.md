# MindGuard AI

MindGuard AI is a simple supportive chat app for students. You can type or speak how you feel, and the backend sends your message to Groq to generate a compassionate response.

This project is intentionally lightweight:
- No Google sign-in
- No Firebase
- No mood history database
- No fallback canned replies

If `GROQ_API_KEY` is not set correctly, the backend will not start. That is by design, because this version is Groq-only.

## Features

- Chat UI with a clean glass-style design
- Browser speech-to-text support
- Groq-powered responses
- Sentiment score returned from the backend with each message
- Mobile-friendly layout

## Tech Stack

| Layer | Tech |
| --- | --- |
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express, Axios, Sentiment |
| AI API | Groq Chat Completions |

## Project Structure

```text
mindguard-simple/
├── client/
│   ├── index.html
│   └── app.js
├── server/
│   ├── index.js
│   ├── package.json
│   ├── package-lock.json
│   └── .env
└── README.md
```

## Requirements

- Node.js 18+ recommended
- A valid Groq API key

## Setup

### 1. Backend

```powershell
cd server
npm install
```

Create a `server/.env` file if it does not already exist:

```env
PORT=5000
GROQ_API_KEY=your_real_groq_api_key_here
GROQ_MODEL=llama-3.1-8b-instant
```

Start the backend:

```powershell
npm start
```

If the key is valid, the server starts on:

```text
http://localhost:5000
```

### 2. Frontend

Open `client/index.html` directly in a browser, or serve the `client` folder locally.

If you want to serve it:

```powershell
cd client
npx serve .
```

If your backend is running somewhere other than `http://localhost:5000`, update `API_URL` in `client/app.js`.

## How It Works

1. The user types a message or uses the microphone button.
2. The frontend sends the message to `POST /api/message`.
3. The backend scores the mood using the `sentiment` package.
4. The backend sends the conversation to Groq.
5. Groq returns the assistant response, and the client renders it in the chat.

## API Endpoints

### `GET /`

Returns a simple server status message.

### `GET /api/health`

Returns health information for the backend.

### `POST /api/message`

Request body:

```json
{
  "message": "I am stressed about exams",
  "history": [
    { "role": "user", "content": "..." },
    { "role": "assistant", "content": "..." }
  ]
}
```

Response:

```json
{
  "reply": "Groq generated response here",
  "mood": -2
}
```

## Notes

- The microphone button uses the browser's built-in speech recognition.
- The app does not store chat history anywhere.
- The UI is static, so there is no build step.

## Disclaimer

MindGuard AI is a student project and is not a replacement for professional mental health care. If you or someone you know is in crisis, contact a local emergency or mental health support service immediately.
