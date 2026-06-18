import { FunctionDeclaration, GoogleGenAI } from "@google/genai";
import { Content, Message } from "./types.js";
import { runBashCommand, TOOL_AVAILABLE } from "./tools.js";
import {
  walkProject,
  listProjectFiles,
  readProjectFile,
  writeProjectFile,
} from "./projectFiles.js";
import { content, projectSnapshot } from "./data.js";

const apiKey = process.env.GEMINI_API_KEY ?? "";
const modelName = process.env.GEMINI_MODEL ?? "gemini-2.0-flash";

const SYSTEM_PROMPT = `You are an AI assistant that updates a React project. Use the available tools to read and write files in the project folder to fulfill user requests.`;

const ai = new GoogleGenAI({ apiKey });

export async function generateWithGemini() {
  const result = await ai.models.generateContent({
    model: modelName,
    contents: content,
    config: {
      tools: [
        { functionDeclarations: TOOL_AVAILABLE as FunctionDeclaration[] },
      ],
      systemInstruction: SYSTEM_PROMPT,
    },
  });

  return result;
}

export async function agentLoop(query: string) {
  const msgEle: Message = {
    role: "user",
    content: query,
    createdAt: new Date().toLocaleDateString(),
  };

  projectSnapshot.messageHistory.push(msgEle);

  content.push({
    role: "user",
    parts: [{ text: query }],
  });

  let response = await generateWithGemini();

  while (response?.functionCalls && response.functionCalls.length > 0) {
    for (const fn of response.functionCalls) {
      let result;
      if (fn.name === "bashTool") {
        if (fn.args) {
          result = runBashCommand(fn.args.command as string);
        }
      } else if (fn.name === "listProjectFiles") {
        result = JSON.stringify(await listProjectFiles());
      } else if (fn.name === "walkProject") {
        if (fn.args) {
          result = JSON.stringify(
            await walkProject(fn.args.directory as string),
          );
        }
      } else if (fn.name === "readProjectFile") {
        if (fn.args) {
          const file = await readProjectFile(fn.args.filePath as string);
          result = file ? JSON.stringify(file) : "File not found";
        }
      } else if (fn.name === "writeProjectFile") {
        if (fn.args) {
          const success = await writeProjectFile(
            fn.args.filePath as string,
            fn.args.content as string,
          );
          result = success ? "File written successfully" : "Failed to write file";
        }
      }

      console.log(`[TOOL] ${fn.name}`);
      content.push({
        role: "assistant",
        parts: [
          {
            functionResponse: {
              name: fn.name,
              response: { result },
              id: fn.id,
            },
          },
        ],
      });
    }

    response = await generateWithGemini();
  }

  projectSnapshot.summary = response?.text ?? "";
  projectSnapshot.messageHistory.push({
    content: response?.text ?? "",
    createdAt: Date.now().toString(),
    role: "assistant",
  });

  projectSnapshot.updatedAt = Date.now().toString();
  projectSnapshot.files = await listProjectFiles();
}
