# Classroom AI

An AI-powered study classroom for university learners. Paste course notes, request structured lessons, ask follow-up questions, use browser speech recognition where supported, listen to tutor replies, and create revision quizzes.

## AI provider and free usage

Classroom AI uses the **Google Gemini API** by default, with the model `gemini-3.8-flash`. Google AI Studio offers a free tier for eligible models, subject to quotas and availability. Free-tier usage is limited and Google may use submitted content to improve its products. Do not paste confidential, personal, or sensitive information into the tutor. If the free quota is reached, wait for the quota to reset or choose another eligible model/tier.

Create a key at https://aistudio.google.com/apikey. No paid OpenAI account is required. Keep the key private.

## Run locally

```bash
npm install
GEMINI_API_KEY=your_google_ai_studio_key npm start
```

Open http://localhost:3000.

## Deploy on Render

This repository is connected to the existing Render web service:
- Build command: `npm install`
- Start command: `npm start`
- Required environment variable: `GEMINI_API_KEY` (secret)
- Optional environment variable: `GEMINI_MODEL` (defaults to `gemini-3.8-flash`)

Add secrets through Render's Environment settings, never in browser code or GitHub. The AI endpoint runs server-side and has request-size and rate limits.

## Features

- Paste or type study notes and course material.
- AI lesson generation with outcomes, stepwise explanations, examples, key terms and exam summaries.
- Follow-up tutor chat grounded in the supplied material.
- Speech-to-text in supported browsers and spoken responses through browser speech synthesis.
- Revision quiz generation, answer checking and downloadable lesson notes.
- Responsive layout for mobile and desktop.

## Limitations

The tutor's spoken voice uses the device/browser speech engine. A photorealistic talking-head video avatar, persistent user accounts, saved cloud lessons, and native mobile app are not included in this first deploy. The AI needs a Google AI Studio API key to be activated. Free API access is quota-limited, not unlimited or guaranteed for high-volume public use.
