import { FunctionCall, FunctionDeclaration, GoogleGenAI } from "@google/genai";
import { Content, Message } from "./types.js";
import { TOOL_AVAILABEL } from "./tools.js";
import { checkAndRunFunction } from "./projectFiles.js";
import { log } from "console";

const messageHistory: Message[] = [];

const apiKey =
  process.env.GEMINI_API_KEY ;
const modelName = process.env.GEMINI_MODEL ?? "gemini-3.5-flash";

const SYSTEM_PROMPT = `you are a powerfil assistant`;

export async function generateWithGemini(history: Content[]) {
  const ai = new GoogleGenAI({ apiKey });

  try {
    const result = await ai.models.generateContent({
      model: modelName,
      contents: history,
      config: {
        tools: [
          { functionDeclarations: TOOL_AVAILABEL as FunctionDeclaration[] },
        ],
        systemInstruction: SYSTEM_PROMPT,
      },
    });

    return result;
  } catch (error) {
    console.log("[ERROR]", error);
  }
}

export async function agentLoop(query: string) {
  const msgEle: Message = {
    role: "user",
    content: query,
    createdAt: new Date().toLocaleDateString(),
  };

  messageHistory.push(msgEle);

  let contents: Content[] = [
    {
      role: "user",
      parts: [{ text: query }],
    },
  ];

  let response = await generateWithGemini(contents);

  console.log("[RESPONSE]", response?.candidates?.[0].content);
  console.log("[RESPONSE_CALL]", response?.functionCalls);

  while (response?.functionCalls && response.functionCalls.length > 0) {
    if (!response) {
      continue;
    }

    const resultOftools = await checkAndRunFunction(response.functionCalls);
    if (!resultOftools) {
      return;
    }

    const toolRes = resultOftools.map((toolRes) => {
      const content:Content = {
        parts: [],
        role:"assistant"
      
      }
    });
    contents = [...toolRes, ...contents];
    response = await generateWithGemini(contents);
    console.log("[RESPONSE]", response);
  }
}
