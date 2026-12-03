import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const PORT = Number(process.env.PORT) || 3000;
export const BACKEND_GEMINI_MODEL = "gemini-3.5-flash-lite";

let aiClient = null;
let cachedApiKey = "";

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not configured.");
  }
  if (!aiClient || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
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

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function isTransientError(err) {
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

function getErrorStatus(err) {
  if (err && typeof err === "object") {
    if (typeof err.status === "number" && err.status >= 400 && err.status < 600) {
      return err.status;
    }
    if (typeof err.statusCode === "number" && err.statusCode >= 400 && err.statusCode < 600) {
      return err.statusCode;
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

async function generateWithRetry(contents, config) {
  const ai = getAiClient();
  const maxRetries = 2;
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent({
        model: BACKEND_GEMINI_MODEL,
        contents,
        config,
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

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      model: BACKEND_GEMINI_MODEL,
    });
  });

  app.post("/api/gemini/generate", async (req, res) => {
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

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const distPath = path.join(__dirname, "dist");
  const distIndexPath = path.join(distPath, "index.html");
  const hasBuiltDist = fs.existsSync(distIndexPath);

  if (process.env.NODE_ENV === "production" && hasBuiltDist) {
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.method !== "GET" || req.path.startsWith("/api/")) {
        next();
        return;
      }
      res.sendFile(distIndexPath);
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT} (Gemini model: ${BACKEND_GEMINI_MODEL})`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
