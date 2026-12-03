# Classroom AI

An AI-powered study classroom for university learners. Paste course notes, request a structured lesson, ask follow-up questions, use browser speech recognition where supported, listen to tutor replies, and create revision quizzes.

## Run locally
```bash
npm install
OPENAI_API_KEY=your_key_here npm start
```
Open http://localhost:3000.

## Deploy on Render
Create a Node web service connected to this repository:
- Build command: `npm install`
- Start command: `npm start`
- Environment: `OPENAI_API_KEY` (secret), optionally `OPENAI_MODEL` (defaults to `gpt-4o-mini`), optionally `OPENAI_BASE_URL` for a compatible API.

Never put API keys in browser code or commit them to GitHub. Add them through Render's Environment settings. The AI endpoint is a server-side proxy with request-size and rate limits.

## Features
- Paste or type study notes and course material.
- AI lesson generation with outcomes, stepwise explanations, examples, key terms and exam summaries.
- Follow-up tutor chat grounded in the supplied material.
- Speech-to-text in supported browsers and spoken responses through browser speech synthesis.
- Revision quiz generation, answer checking and downloadable lesson notes.
- Responsive layout for mobile and desktop.

## Limitations
The tutor's spoken voice uses the device/browser speech engine. A photorealistic talking-head video avatar, persistent user accounts, saved cloud lessons, and native mobile app are not included in this first deploy. Those require additional services and configuration. AI responses require a valid provider API key.
