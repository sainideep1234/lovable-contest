import { Message, ProjectSnapshot } from "./types.js";
const previewUrl = process.env.PROJECT_PREVIEW_URL ?? "http://localhost:5174";

export const projectSnapshot: ProjectSnapshot = {
  files: [],
  messageHistory: [],
  previewUrl: previewUrl,
  summary: "",
  updatedAt: "",
};

export const content: any[] = [];
