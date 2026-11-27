import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../server.js";

let server;
let tempDir;
let baseUrl;

async function startServer() {
  tempDir = await mkdtemp(join(tmpdir(), "job-board-test-"));
  server = createApp({ savedJobsPath: join(tempDir, "saved-jobs.json") });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
}

async function jsonRequest(path, options) {
  const response = await fetch(`${baseUrl}${path}`, options);
  return { status: response.status, body: await response.json() };
}

afterEach(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  if (tempDir) await rm(tempDir, { recursive: true, force: true });
  server = undefined;
  tempDir = undefined;
});

test("GET saved starts empty", async () => {
  await startServer();
  assert.deepEqual(await jsonRequest("/api/saved"), { status: 200, body: [] });
});

test("POST saves a valid job and GET returns the job details", async () => {
  await startServer();
  const saved = await jsonRequest("/api/saved", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jobId: "j1" }) });
  assert.equal(saved.status, 200);
  assert.equal(saved.body.job.id, "j1");
  const list = await jsonRequest("/api/saved");
  assert.equal(list.status, 200);
  assert.deepEqual(list.body.map((job) => job.id), ["j1"]);
});

test("saving the same job twice does not create a duplicate", async () => {
  await startServer();
  const options = { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jobId: "j1" }) };
  await jsonRequest("/api/saved", options);
  await jsonRequest("/api/saved", options);
  assert.deepEqual((await jsonRequest("/api/saved")).body.map((job) => job.id), ["j1"]);
  assert.deepEqual(JSON.parse(await readFile(join(tempDir, "saved-jobs.json"), "utf8")), ["j1"]);
});

test("POST rejects missing IDs and unknown jobs with clear errors", async () => {
  await startServer();
  assert.deepEqual(await jsonRequest("/api/saved", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({}) }), { status: 400, body: { error: "jobId is required and must be a string" } });
  assert.deepEqual(await jsonRequest("/api/saved", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jobId: "unknown" }) }), { status: 404, body: { error: "Job 'unknown' not found" } });
});

test("DELETE removes a saved job; deleting an unsaved job returns 404", async () => {
  await startServer();
  await jsonRequest("/api/saved", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jobId: "j3" }) });
  assert.deepEqual(await jsonRequest("/api/saved/j3", { method: "DELETE" }), { status: 200, body: { deleted: "j3" } });
  assert.deepEqual((await jsonRequest("/api/saved")).body, []);
  assert.deepEqual(await jsonRequest("/api/saved/j3", { method: "DELETE" }), { status: 404, body: { error: "Job is not in saved jobs" } });
});

test("saved jobs persist in the JSON file", async () => {
  await startServer();
  await jsonRequest("/api/saved", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jobId: "j6" }) });
  await new Promise((resolve) => server.close(resolve));
  server = createApp({ savedJobsPath: join(tempDir, "saved-jobs.json") });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
  assert.deepEqual((await jsonRequest("/api/saved")).body.map((job) => job.id), ["j6"]);
});

test("POST rejects malformed JSON with a 400 response", async () => {
  await startServer();
  assert.deepEqual(await jsonRequest("/api/saved", { method: "POST", headers: { "content-type": "application/json" }, body: "{bad json" }), { status: 400, body: { error: "Request body must be valid JSON" } });
});
