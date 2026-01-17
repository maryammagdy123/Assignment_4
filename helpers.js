import { resolve } from "node:path";

import { readFile, writeFile } from "node:fs/promises";

export function readFileContent(filePath) {
  return readFile(filePath, "utf-8");
}
export function writeFileContent(filePath, content) {
  return writeFile(filePath, content, "utf-8");
}
