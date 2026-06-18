import { Type } from "@google/genai";
import { execSync } from "node:child_process";

const bashTool = {
  name: "bashTool",
  description: "run bash commands in the project directory",
  parameters: {
    type: Type.OBJECT,
    properties: {
      command: {
        type: Type.STRING,
        description: "command to run in terminal like ls",
      },
    },
    required: ["command"],
  },
};

export function runBashCommand(command: string) {
  if (!command) return;
  try {
    execSync(command, { encoding: "utf-8" });
    return "successfully ran bash command";
  } catch (error) {
    return `Execution failed: ${(error as Error).message}`;
  }
}

const listProjectFilesTool = {
  name: "listProjectFiles",
  description:
    "list all editable files in the project folder (excluding node_modules, dist, .vite)",
};

const walkProjectTool = {
  name: "walkProject",
  description: "recursively list all files in a directory",
  parameters: {
    type: Type.OBJECT,
    properties: {
      directory: {
        type: Type.STRING,
        description: "directory path to explore",
      },
    },
    required: ["directory"],
  },
};

const readProjectFileTool = {
  name: "readProjectFile",
  description: "read the contents of a file in the project folder",
  parameters: {
    type: Type.OBJECT,
    properties: {
      filePath: {
        type: Type.STRING,
        description: "relative path to the file (e.g. src/App.tsx)",
      },
    },
    required: ["filePath"],
  },
};

const writeProjectFileTool = {
  name: "writeProjectFile",
  description: "write content to a file in the project folder",
  parameters: {
    type: Type.OBJECT,
    properties: {
      filePath: {
        type: Type.STRING,
        description: "relative path to the file (e.g. src/App.tsx)",
      },
      content: {
        type: Type.STRING,
        description: "the full file content to write",
      },
    },
    required: ["filePath", "content"],
  },
};

export const TOOL_AVAILABLE = [
  walkProjectTool,
  listProjectFilesTool,
  readProjectFileTool,
  writeProjectFileTool,
  bashTool,
];
