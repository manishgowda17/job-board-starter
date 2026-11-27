const jobsList = document.getElementById("jobs");
const savedList = document.getElementById("saved-jobs");
const search = document.getElementById("search");
const savedCount = document.getElementById("saved-count");
const emptyJobs = document.getElementById("empty-jobs");
const emptySaved = document.getElementById("empty-saved");
const savedSection = document.getElementById("saved-section");
const savedToggle = document.getElementById("saved-toggle");

async function request(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

function jobCard(job, saved = false) {
  const li = document.createElement("li");
  li.className = "job-card";
  const info = document.createElement("div");
  info.className = "job-info";
  const title = document.createElement("h3");
  title.className = "job-title";
  title.textContent = job.title;
  const company = document.createElement("div");
  company.className = "company-line";
  company.textContent = `${job.company} · ${job.location}`;
  const meta = document.createElement("div");
  meta.className = "meta";
  const location = document.createElement("span");
  location.className = "tag";
  location.textContent = job.location;
  const stipend = document.createElement("span");
  stipend.className = "tag stipend";
  stipend.textContent = `₹${job.stipend.toLocaleString("en-IN")} / month`;
  meta.append(location, stipend);
  info.append(title, company, meta);
  const button = document.createElement("button");
  button.className = `btn ${saved ? "remove" : ""}`;
  button.type = "button";
  button.textContent = saved ? "Remove" : "Save job";
  button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      if (saved) await request(`/api/saved/${encodeURIComponent(job.id)}`, { method: "DELETE" });
      else await request("/api/saved", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jobId: job.id }) });
      await refresh();
    } catch (error) {
      alert(error.message);
    } finally { button.disabled = false; }
  });
  li.append(info, button);
  return li;
}

async function showJobs(query = "") {
  const jobs = await request(`/api/jobs?q=${encodeURIComponent(query)}`);
  const saved = await request("/api/saved");
  const savedIds = new Set(saved.map((job) => job.id));
  jobsList.replaceChildren(...jobs.map((job) => jobCard(job, savedIds.has(job.id))));
  emptyJobs.classList.toggle("hidden", jobs.length !== 0);
}

async function showSaved() {
  const saved = await request("/api/saved");
  savedList.replaceChildren(...saved.map((job) => jobCard(job, true)));
  savedCount.textContent = saved.length;
  emptySaved.classList.toggle("hidden", saved.length !== 0);
}

async function refresh() {
  await Promise.all([showJobs(search.value), showSaved()]);
}

savedToggle.addEventListener("click", () => {
  const isOpen = savedSection.classList.toggle("hidden") === false;
  savedToggle.setAttribute("aria-expanded", String(isOpen));
});

search.addEventListener("input", () => showJobs(search.value).catch((error) => alert(error.message)));
refresh().catch((error) => alert(error.message));
