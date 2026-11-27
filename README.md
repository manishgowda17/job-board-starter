# Job board

A small job board with made-up jobs and companies. Built with Node.js 20+ and no third-party packages.

Clone the repo:

git clone https://github.com/manishgowda17/job-board-starter

Change Directory:

cd job-board-starter

## Run it

```bash
npm start      # open http://localhost:3000
npm test       # run the Node built-in test suite
```

## What I built

- Save jobs from the listings and view them in a Saved jobs section.
- Remove jobs from the saved list.
- `POST /api/saved` accepts `{ "jobId": "..." }`, `GET /api/saved` lists saved job details, and `DELETE /api/saved/:jobId` removes a saved job.
- Saved job IDs are stored in `data/saved-jobs.json`, so they survive page reloads and server restarts.
- Duplicate saves are ignored. Missing IDs return `400`, unknown job IDs return `404`, and invalid JSON returns `400`.

## Design decision

I store only job IDs rather than copies of job objects. The job details are looked up from the original `jobs.json` when the saved list is requested. This avoids duplicating data and keeps saved jobs consistent with the source listing.

## Tests

The tests use Node's built-in `node:test` runner and make HTTP requests to a temporary server. They cover empty lists, saving and listing, duplicate prevention, invalid and unknown IDs, removal, and persistence.

## What I would do next

For a larger app, I would add user accounts so saved jobs are private to each user, and use a database with migrations and stronger concurrent-write handling.
