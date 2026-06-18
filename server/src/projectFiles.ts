import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Content, ProjectFile, ToolCallResult } from "./types.js";
import { runbashCoamand } from "./tools.js";
import { FunctionCall } from "@google/genai";

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);
const projectRoot = path.resolve(currentDirectory, "../../project");

const editableExtensions = new Set([
  ".css",
  ".html",
  ".js",
  ".jsx",
  ".json",
  ".ts",
  ".tsx",
]);
const ignoredDirectories = new Set(["node_modules", "dist", ".vite"]);

export async function listProjectFiles(): Promise<ProjectFile[]> {
  const paths = await walkProject(projectRoot);
  const files = await Promise.all(
    paths.map(async (filePath) => ({
      path: toProjectPath(filePath),
      content: await readFile(filePath, "utf8"),
    })),
  );

  return files.sort((left, right) => left.path.localeCompare(right.path));
}

async function walkProject(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) {
        files.push(...(await walkProject(fullPath)));
      }
      continue;
    }

    if (entry.isFile() && editableExtensions.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }

  return files;
}

function toProjectPath(filePath: string) {
  return path.relative(projectRoot, filePath).split(path.sep).join("/");
}

export async function checkAndRunFunction(
  toolToCall: FunctionCall[],
): Promise<ToolCallResult[]> {
  const resultOfunctionCall: ToolCallResult[] = [];

  for (const tool of toolToCall) {
    console.log("[TOOL_CALLING]", tool.name);

    if (tool.name == "bash_tool") {
      const result = runbashCoamand(tool.args!.comand as string);

      if (tool.args) {
        let toolResponse: ToolCallResult = {
          functionResponse: {
            id: tool.id!,
            name: tool.name,
            response: result!,
          },
        };

        resultOfunctionCall.push(toolResponse);
      }
    } else if (tool.name === "listProjectFiles") {
      if (tool.args) {
        const result = await listProjectFiles();
        console.log("[TOOL_CALLING]", tool.name);

        if (tool.args) {
          let toolResponse: ToolCallResult = {
            functionResponse: {
              id: tool.id!,
              name: tool.name,
              response: JSON.stringify(result!),
            },
          };

          resultOfunctionCall.push(toolResponse);
        }
      }
    } else if (tool.name === "walkProject") {
      if (tool.args) {
        const result = await walkProject(tool.args.directory as string);
        if (tool.args) {
          let toolResponse: ToolCallResult = {
            functionResponse: {
              id: tool.id!,
              name: tool.name,
              response: JSON.stringify(result!),
            },
          };

          resultOfunctionCall.push(toolResponse);
        }
      }
    } else if (tool.name === "toProjectPath") {
      if (tool.args) {
        const result = toProjectPath(tool.args.filePath as string);
        let toolResponse: ToolCallResult = {
          functionResponse: {
            id: tool.id!,
            name: tool.name,
            response: JSON.stringify(result!),
          },
        };

        resultOfunctionCall.push(toolResponse);
      }
    }

    toolToCall.shift();
  }

  return resultOfunctionCall;
}
