# Tactical Strategy Sandbox

A local, web-based tactical military strategy sandbox. Draw attack arrows and
defense lines on a terrain map, then run a local battle simulator that factors
in terrain, force strength, and defensive positioning to resolve the outcome.

## Features

- **Interactive terrain map** — grid-based SVG map with four terrain types
  (Plains, Mountains, Rivers, Forests), each with its own attack/defense
  combat modifiers.
- **Drawing & planning mode** — click-drag to draw attack arrows (axes of
  advance) and defense lines directly over the map.
- **Live on-screen edit mode** — resize the map, paint terrain, add/rename
  region labels, and add/reposition/delete forces, all from the UI (no code
  edits required).
- **Local AI battle simulator** — a deterministic, local scoring engine
  (`src/lib/simulate.ts`) resolves each attack arrow against the nearest
  defender, weighting terrain crossed, defensive terrain, fortified defense
  lines, and simultaneous "focus fire" on the same defender.
- **AI Strategy Assistant sidebar** — sends a text summary of your plan to
  ChatGPT or Claude for professional analysis and counter-proposals. Works
  out of the box with a built-in mock analyst if no API key is configured.
- **Persistence** — maps, battle plans, and simulation history are saved to
  your browser's LocalStorage automatically, so nothing is lost between
  sessions.

## Requirements

- Node.js 18+ (Node 22 recommended; you already have this if you can run
  `node --version` in a terminal)

## Setup

```bash
cd tactical-sandbox
npm install
```

### (Optional) Connect a real AI assistant

By default the AI Strategy Assistant panel uses a built-in mock analyst so
the app works immediately with no configuration. To get real analysis from
ChatGPT or Claude:

```bash
cp .env.example .env
```

Then edit `.env` and paste in **one** of:

```
OPENAI_API_KEY=sk-...
```

or

```
ANTHROPIC_API_KEY=sk-ant-...
```

Restart the dev server after editing `.env`. Your API key is only ever read
by the local dev server (`vite.config.ts`) and is never sent to the browser.

## Launch

```bash
npm run dev
```

Then open the URL it prints — normally **http://localhost:5173**.

## How to use it

1. **Edit Map tab** — rename the map, resize the grid, use "Paint Terrain"
   plus the terrain swatches in the toolbar to shape the battlefield, add
   region labels, and place/edit/remove forces.
2. **Toolbar** — switch between Select/Move, Paint Terrain, Draw Attack
   Arrow, Draw Defense Line, Place Player/AI Force, Add Region Label, and
   Erase. Click-drag on the map to draw arrows/lines; click to place forces
   or labels.
3. **Plan & Battle tab** — name and save your battle plan, review your drawn
   arrows/lines, then hit **Execute Sim** to run the local battle
   simulator. Results (per-arrow outcome, casualties, terrain breakdown) are
   shown immediately and logged to Simulation History.
4. **AI Assistant tab** — review the auto-generated plan description (or
   edit it), then click **Get Analysis** for a written tactical critique.

## Project structure

```
src/
  components/     UI panels (map, toolbar, edit panel, sim panel, AI panel)
  lib/             grid math (Bresenham line walk) and the battle sim engine
  store/           Zustand store with LocalStorage persistence
  constants.ts     terrain modifiers/colors and the default map
  types.ts         shared TypeScript types
vite.config.ts     dev server + the /api/strategy-assistant LLM proxy
```

## Build for production

```bash
npm run build
npm run preview
```
