import { Type } from "@google/genai";
import { execSync } from "node:child_process";
import { describe } from "node:test";

// put your tools here
const bashTool = {
  name: "bash_tool",
  description: "run the bash comands ",
  parameters: {
    type: Type.OBJECT,
    properties: {
      comand: {
        type: Type.STRING,
        description: "comadn to run in terminal like ls ",
      },
    },
    required: ["comand"],
  },
};

export function runbashCoamand(comand: string) {
  if (!comand) {
    return;
  }
  try {
    // Execution pauses here until the command finishes
    const output = execSync(comand, { encoding: "utf-8" });
    return `successfullly run bash comand`;
  } catch (error) {
    return `Execution failed: ${(error as Error).message}`;
  }
}

const listProjectFilesTool = {
  name: "listProjectFiles",
  description:
    "to list all the fils in project folder except node_modules and unwanted files",
};

const walkProjectTool = {
  name: "walkProject",
  description: "to list all the folders present in the project ",
  parameters: {
    type: Type.OBJECT,
    properties: {
      directory: {
        type: Type.STRING,
        description: "directory in which agent want to explore",
      },
    },
    required: ["directory"],
  },
};

const toProjectPathTool = {
  name: "toProjectPath",
  description: "to give the path of a file or directory",
  parameters: {
    type: Type.OBJECT,
    properties: {
      filePath: {
        type: Type.STRING,
        description: "file path in of a particular file in a directory",
      },
    },
    required: ["filePath"],
  },
};

export const TOOL_AVAILABEL = [
  walkProjectTool,
  listProjectFilesTool,
  toProjectPathTool,
  bashTool,
];
