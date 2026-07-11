import { defineConfig, type Plugin, type Connect } from "vite";
import react from "@vitejs/plugin-react";
import dotenv from "dotenv";
import type { IncomingMessage, ServerResponse } from "node:http";

dotenv.config();

function readJsonBody(req: IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
}

const SYSTEM_PROMPT = `You are a professional military strategy analyst reviewing a tactical plan
submitted from a battle-planning sandbox tool. The user will describe their planned axes of
advance, defensive posture, and terrain, along with the outcome of a local battle simulation.
Give a concise, professional analysis: (1) key strengths of the plan, (2) key risks or
vulnerabilities, (3) 2-4 concrete counter-proposals or improvements. Keep it under 300 words.`;

async function callOpenAI(userPrompt: string) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI API error (${res.status}): ${text}`);
  }
  const json = await res.json();
  return json.choices?.[0]?.message?.content ?? "(no content returned)";
}

async function callAnthropic(userPrompt: string) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5-20250929";
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey || "",
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 700,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Anthropic API error (${res.status}): ${text}`);
  }
  const json = await res.json();
  return json.content?.[0]?.text ?? "(no content returned)";
}

function mockAnalysis(userPrompt: string) {
  return [
    "[MOCK ANALYSIS — no API key configured]",
    "",
    "This is a placeholder response from the built-in mock analyst so the AI Strategy Assistant",
    "panel works out of the box. To get real analysis from ChatGPT or Claude, add OPENAI_API_KEY",
    "or ANTHROPIC_API_KEY to a .env file in the tactical-sandbox/ folder and restart `npm run dev`.",
    "",
    "Generic tactical notes based on your submission:",
    "- Concentrate combat power at a single decisive point rather than splitting it evenly.",
    "- Avoid frontal assaults through mountains or river crossings without a supporting axis.",
    "- Use forests to screen your approach and deny the defender early warning.",
    "",
    `Your submitted plan summary: "${userPrompt.slice(0, 220)}${userPrompt.length > 220 ? "…" : ""}"`,
  ].join("\n");
}

function llmProxyPlugin(): Plugin {
  return {
    name: "llm-proxy",
    configureServer(server) {
      const statusHandler: Connect.NextHandleFunction = (_req, res) => {
        sendJson(res, 200, {
          openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
          anthropicConfigured: Boolean(process.env.ANTHROPIC_API_KEY),
        });
      };

      const assistantHandler: Connect.NextHandleFunction = async (req, res) => {
        if (req.method !== "POST") {
          sendJson(res, 405, { error: "Method not allowed" });
          return;
        }
        try {
          const body = await readJsonBody(req);
          const userPrompt: string = body?.prompt || "";
          if (!userPrompt.trim()) {
            sendJson(res, 400, { error: "Missing 'prompt' in request body" });
            return;
          }

          if (process.env.ANTHROPIC_API_KEY) {
            const analysis = await callAnthropic(userPrompt);
            sendJson(res, 200, { provider: "anthropic", analysis });
            return;
          }
          if (process.env.OPENAI_API_KEY) {
            const analysis = await callOpenAI(userPrompt);
            sendJson(res, 200, { provider: "openai", analysis });
            return;
          }
          sendJson(res, 200, { provider: "mock", analysis: mockAnalysis(userPrompt) });
        } catch (err: any) {
          sendJson(res, 500, { error: err?.message || "Unknown server error" });
        }
      };

      server.middlewares.use("/api/strategy-assistant/status", statusHandler);
      server.middlewares.use("/api/strategy-assistant", assistantHandler);
    },
  };
}

export default defineConfig({
  plugins: [react(), llmProxyPlugin()],
});
