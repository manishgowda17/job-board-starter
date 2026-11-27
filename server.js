// A small job board: a JSON API and one page. Run with `npm start`.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadJobs, searchJobs, findJob } from "./lib/jobs.js";
import { loadSavedIds, writeSavedIds } from "./lib/saved.js";

const PORT = Number(process.env.PORT ?? 3000);
const DEFAULT_SAVED_PATH = fileURLToPath(new URL("./data/saved-jobs.json", import.meta.url));

function sendJson(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

async function readJsonBody(req) {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  if (!raw) return {};
  try { return JSON.parse(raw); }
  catch { throw Object.assign(new Error("Request body must be valid JSON"), { status: 400 }); }
}

export function createApp({ savedJobsPath = DEFAULT_SAVED_PATH } = {}) {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (req.method === "GET" && url.pathname === "/api/jobs") {
        const jobs = await loadJobs();
        return sendJson(res, 200, searchJobs(jobs, url.searchParams.get("q")));
      }

      if (req.method === "GET" && url.pathname === "/api/saved") {
        const [jobs, savedIds] = await Promise.all([loadJobs(), loadSavedIds(savedJobsPath)]);
        return sendJson(res, 200, savedIds.map((id) => findJob(jobs, id)).filter(Boolean));
      }

      if (req.method === "POST" && url.pathname === "/api/saved") {
        const body = await readJsonBody(req);
        if (typeof body.jobId !== "string" || !body.jobId.trim()) {
          return sendJson(res, 400, { error: "jobId is required and must be a string" });
        }
        const jobs = await loadJobs();
        const job = findJob(jobs, body.jobId);
        if (!job) return sendJson(res, 404, { error: `Job '${body.jobId}' not found` });
        const savedIds = await loadSavedIds(savedJobsPath);
        if (!savedIds.includes(job.id)) {
          savedIds.push(job.id);
          await writeSavedIds(savedJobsPath, savedIds);
        }
        return sendJson(res, 200, { job, saved: true });
      }

      if (req.method === "DELETE" && url.pathname.startsWith("/api/saved/")) {
        const jobId = decodeURIComponent(url.pathname.slice("/api/saved/".length));
        const savedIds = await loadSavedIds(savedJobsPath);
        if (!savedIds.includes(jobId)) return sendJson(res, 404, { error: "Job is not in saved jobs" });
        await writeSavedIds(savedJobsPath, savedIds.filter((id) => id !== jobId));
        return sendJson(res, 200, { deleted: jobId });
      }

      if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/app.js" || url.pathname === "/style.css")) {
        const file = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
        const type = file.endsWith(".html") ? "text/html" : file.endsWith(".css") ? "text/css" : "text/javascript";
        const body = await readFile(new URL(`./public/${file}`, import.meta.url));
        res.writeHead(200, { "content-type": `${type}; charset=utf-8` });
        return res.end(body);
      }
      sendJson(res, 404, { error: "Not found" });
    } catch (err) {
      if (err.status) return sendJson(res, err.status, { error: err.message });
      console.error(err);
      sendJson(res, 500, { error: "Something went wrong" });
    }
  });
}

// Started directly (npm start), not imported by a test.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createApp().listen(PORT, () => console.log(`Job board on http://localhost:${PORT}`));
}
