// Saved job IDs are stored in a JSON file. No database is needed for this app.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

export async function loadSavedIds(path) {
  try {
    const parsed = JSON.parse(await readFile(path, "utf8"));
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

export async function writeSavedIds(path, ids) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(ids, null, 2)}\n`, "utf8");
}
