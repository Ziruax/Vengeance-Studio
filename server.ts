import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const PORT = Number(process.env.PORT) || 3000;
export const BACKEND_GEMINI_MODEL = "gemini-3.5-flash-lite";

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not configured.");
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("503") ||
    msg.includes("429") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("high demand") ||
    msg.includes("ECONNRESET") ||
    msg.includes("ETIMEDOUT")
  );
}

function getErrorStatus(err: unknown): number {
  if (err && typeof err === "object") {
    const anyErr = err as Record<string, unknown>;
    if (typeof anyErr.status === "number" && anyErr.status >= 400 && anyErr.status < 600) {
      return anyErr.status;
    }
    if (typeof anyErr.statusCode === "number" && anyErr.statusCode >= 400 && anyErr.statusCode < 600) {
      return anyErr.statusCode;
    }
  }
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes("API_KEY_INVALID") || msg.includes("400")) return 400;
  if (msg.includes("PERMISSION_DENIED") || msg.includes("403")) return 403;
  if (msg.includes("NOT_FOUND") || msg.includes("404")) return 404;
  if (msg.includes("RESOURCE_EXHAUSTED") || msg.includes("429")) return 429;
  if (msg.includes("UNAVAILABLE") || msg.includes("503")) return 503;
  return 500;
}

async function generateWithRetry(
  contents: unknown,
  config?: Record<string, unknown>
) {
  const ai = getAiClient();
  const maxRetries = 2;
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent({
        model: BACKEND_GEMINI_MODEL,
        contents: contents as Parameters<typeof ai.models.generateContent>[0]["contents"],
        config: config as Parameters<typeof ai.models.generateContent>[0]["config"],
      });
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries && isTransientError(err)) {
        await sleep(1000 * Math.pow(2, attempt));
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      status: "ok",
      model: BACKEND_GEMINI_MODEL,
    });
  });

  app.post("/api/gemini/generate", async (req: Request, res: Response) => {
    try {
      const { contents, config } = req.body ?? {};
      if (contents === undefined || contents === null) {
        res.status(400).json({ error: "Request body must include 'contents'." });
        return;
      }

      const response = await generateWithRetry(contents, config);

      res.json({
        model: BACKEND_GEMINI_MODEL,
        text: response.text ?? "",
        candidates: response.candidates ?? [],
      });
    } catch (err) {
      const status = getErrorStatus(err);
      const message = err instanceof Error ? err.message : "Failed to generate content";
      console.error(`[Backend Gemini Error] (${BACKEND_GEMINI_MODEL}) status=${status}:`, message);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const distPath = path.join(__dirname, "dist");

    app.use(express.static(distPath));
    app.use((req: Request, res: Response, next) => {
      if (req.method !== "GET" || req.path.startsWith("/api/")) {
        next();
        return;
      }
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT} (Gemini model: ${BACKEND_GEMINI_MODEL})`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
