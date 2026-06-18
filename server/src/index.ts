import "dotenv/config";
import cors from "cors";
import express from "express";
import { agentLoop } from "./gemini.js";
import { projectSnapshot } from "./data.js";

const app = express();
const port = Number(process.env.PORT ?? 8787);

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_request, response) => {
  response.json({ ok: true });
});

app.get("/api/project", async (_request, response) => {
  response.json(projectSnapshot);
});

app.post("/api/messages", async (request, response) => {
  const { message } = request.body;

  await agentLoop(message);
  response.json(projectSnapshot);
});

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
