# Founder Task Tracker

A local, single-page daily task tracker and streak builder, built with Next.js, TypeScript, and Tailwind CSS.

## Features

- **Daily Task Tracker** — check off tasks throughout the day; a "New Day" button clears today's checkmarks, and each calendar day starts fresh automatically.
- **Streak Counter** — tracks consecutive days where every task was completed, plus your best-ever streak, with a 14-day history grid.
- **Live Edit Mode** — add, rename, delete, and reorder (drag-and-drop) your daily task templates without touching code.
- **AI Assistant sidebar** — ask for feedback on your task history; wired to a backend API route that can call Claude or ChatGPT once you add an API key.
- **Persistence** — everything (tasks, checkmarks, streaks) is saved to your browser's `localStorage`, so closing the terminal or tab doesn't lose data.

## Run it locally

```bash
cd founder-task-tracker
npm install   # only needed the first time
npm run dev
```

Then open **http://localhost:3000** in your browser.

## Enabling the AI Assistant (optional)

The AI Assistant sidebar works without any setup — it just tells you it isn't connected yet. To enable it:

1. Copy the example env file:
   ```bash
   cp .env.local.example .env.local
   ```
2. Open `.env.local` and paste in an `ANTHROPIC_API_KEY` (from https://console.anthropic.com/settings/keys) and/or an `OPENAI_API_KEY` (from https://platform.openai.com/api-keys).
3. Restart `npm run dev`.

If both keys are set, Anthropic is used by default — set `AI_PROVIDER=openai` in `.env.local` to switch.

## Data storage

All app data lives in your browser's `localStorage` under the key `founder-task-tracker/v1`. There's no server-side database — clearing your browser's site data for `localhost:3000` will reset the app.

## Tech stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS v4
- `@anthropic-ai/sdk` and `openai` (server-side only, used by `/api/ai-assistant`)
