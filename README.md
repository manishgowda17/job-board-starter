# Job Board

A simple job board built with **Node.js 20+** and no third-party packages. It allows users to browse job listings, save jobs they are interested in, view saved jobs, and remove them.

## Features

- Browse available job listings.
- Search jobs by title, company, or location.
- Save jobs to a personal saved list.
- View saved jobs from the **Saved Jobs** button.
- Remove jobs from the saved list.
- Persist saved jobs using a JSON file.
- Prevent duplicate saved jobs.
- Handle invalid requests and unknown job IDs.
- Responsive and simple user interface.

## Tech Stack

- **Backend:** Node.js
- **Frontend:** HTML, CSS, JavaScript
- **Storage:** JSON file
- **Testing:** Node.js built-in test runner (`node:test`)
- **Dependencies:** None

## Getting Started

### Prerequisites

- Node.js 20 or newer
- Git

### Clone the repository

```bash
git clone https://github.com/manishgowda17/job-board-starter.git
```

### Navigate to the project directory

```bash
cd job-board-starter
```

### Run the application

```bash
npm start
```

Open the application in your browser:

[http://localhost:3000](http://localhost:3000)

### Run tests

```bash
npm test
```

The project uses Node.js's built-in test runner, so no additional testing packages are required.

## How It Works

1. Browse the available jobs on the homepage.
2. Click **Save** on a job you want to keep.
3. Click the **Saved Jobs** button to view your saved listings.
4. Remove a job whenever you no longer need it.
5. Saved jobs remain available after refreshing the page or restarting the server.

## API Endpoints

### Save a job

**Endpoint:** `POST /api/saved`

Request body:

```json
{
  "jobId": "j1"
}
```

Saves the specified job.

- Returns a successful response when the job is saved.
- Duplicate saves are ignored.
- Missing `jobId` returns `400 Bad Request`.
- Unknown job IDs return `404 Not Found`.

### Get saved jobs

**Endpoint:** `GET /api/saved`

Returns the saved jobs along with their details.

Example response:

```json
[
  {
    "id": "j1",
    "title": "Software Engineer Intern",
    "company": "Example Company"
  }
]
```

### Remove a saved job

**Endpoint:** `DELETE /api/saved/:jobId`

Example:

```http
DELETE /api/saved/j1
```

Removes the specified job from the saved list.

## Data Persistence

Saved job IDs are stored in:

```text
data/saved-jobs.json
```

Example:

```json
[
  "j1",
  "j3"
]
```

The application stores only job IDs rather than complete job objects. When saved jobs are requested, their details are retrieved from the original job listings.

This avoids data duplication and keeps saved job information consistent with the source data.

## Testing

Automated tests are implemented using:

- `node:test`
- `node:assert`
- Temporary storage
- HTTP requests to a test server

Tests cover:

- Retrieving an empty saved jobs list.
- Saving a valid job.
- Retrieving saved jobs.
- Preventing duplicate saves.
- Handling missing job IDs.
- Handling unknown job IDs.
- Removing saved jobs.
- Handling removal of unsaved jobs.
- Persistence across server restarts.
- Handling malformed JSON requests.

Run the test suite:

```bash
npm test
```

## Design Decision

I chose to store only job IDs in a JSON file instead of duplicating the complete job objects.

The saved job details are retrieved from the original job listings whenever the saved jobs endpoint is requested. This keeps the storage lightweight, avoids duplicated data, and ensures the saved listings remain consistent with the source data.

For this project, JSON file storage is sufficient because the application is small and does not require a database or additional dependencies.

## Future Improvements

- Add user authentication so saved jobs are private to individual users.
- Replace JSON storage with a database for larger applications.
- Add pagination for job listings.
- Improve concurrent-write handling.
- Add more advanced filtering, such as job type, location, and salary.
- Add additional API and frontend integration tests.

## License

This project was created as a coding assignment and learning project.

