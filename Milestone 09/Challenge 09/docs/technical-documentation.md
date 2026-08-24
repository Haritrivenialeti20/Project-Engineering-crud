# Focus Log
## Technical Documentation

**Project:** Focus Log

**Repository:** [Project-Engineering-crud](https://github.com/Haritrivenialeti20/Project-Engineering-crud)

**Document purpose:** Challenge #10 — project-specific software documentation

> Focus Log is a single-user productivity application that records focused work sessions so the user can understand where study and build time went. This document describes the implementation that exists in the repository, rather than a generic MERN template.

## 1. System Architecture

Focus Log uses a deliberately small full-stack architecture. The browser loads a static frontend made from `index.html`, `styles.css`, and `app.js`. The JavaScript client sends JSON requests to an Express API running in Node.js. The API validates the request, executes parameterized SQL statements against a local SQLite database, and returns JSON to the browser. The browser then re-renders the history list and total minutes.

The project does **not** use MongoDB, Mongoose, React, or an external API. It is therefore not a MERN application; it uses vanilla JavaScript, Express, and SQLite because the assignment’s original CRUD implementation was optimized for zero-configuration local persistence. This distinction is intentional and prevents the documentation from claiming components that are not present in the codebase.

![Focus Log architecture](architecture.png)

In a deployment, the frontend can be served as static files by Netlify or GitHub Pages, while the backend can run as a Render Web Service. The frontend’s API base URL is configured through the `window.BACKEND_URL` value in `app.js`; local development defaults to `http://localhost:3000`. The browser never opens the SQLite file directly. All data access passes through Express routes.

The request flow is consistent for every operation: a user action triggers `fetch()`, Express parses JSON and applies validation, SQLite performs the insert/select/update/delete, and the response returns either the requested record or a structured error. The `/health` endpoint provides a deployment check without touching application data.

## 2. API Documentation

The API is implemented in `backend/server.js`. All application responses are JSON except the successful delete response, which intentionally returns HTTP 204 with no body.

### 2.1 Health check

| Item | Contract |
|---|---|
| Method and route | `GET /health` |
| Request body | None |
| Success response | `{ "status": "ok" }` |
| Status codes | `200 OK` |
| Purpose | Confirms that the Node.js process is listening and responding. |

### 2.2 Read focus logs

| Item | Contract |
|---|---|
| Method and route | `GET /api/logs` |
| Request body | None |
| Success response | JSON array of log objects, ordered newest first. |
| Object shape | `{ "id": number, "task": string, "minutes": number, "energy": "Low" | "Steady" | "High", "logged_at": string }` |
| Status codes | `200 OK` |
| Ordering | `logged_at DESC, id DESC` |

Example response:

```json
[
  {
    "id": 7,
    "task": "Finish API documentation",
    "minutes": 45,
    "energy": "Steady",
    "logged_at": "2026-08-24 10:30:00"
  }
]
```

### 2.3 Create a focus log

| Item | Contract |
|---|---|
| Method and route | `POST /api/logs` |
| Request body | `{ "task": string, "minutes": integer, "energy": "Low" | "Steady" | "High" }` |
| Validation | `task` must contain non-whitespace text; `minutes` must be an integer from 1 through 1440; `energy` must be one of the three enumerated values. |
| Success response | The newly inserted log object. |
| Status codes | `201 Created`; `400 Bad Request` for invalid input. |

Example request:

```json
{
  "task": "Write technical documentation",
  "minutes": 35,
  "energy": "High"
}
```

### 2.4 Update a focus log

| Item | Contract |
|---|---|
| Method and route | `PUT /api/logs/:id` |
| Path parameter | `id` is the integer primary-key identifier of the log. |
| Request body | Same shape and validation rules as `POST /api/logs`. |
| Success response | The updated log object. |
| Status codes | `200 OK`; `400 Bad Request` for invalid input; `404 Not Found` when the identifier does not exist. |

The update statement changes `task`, `minutes`, and `energy` while preserving the original `id` and timestamp. This allows a user to correct a session without creating a duplicate record.

### 2.5 Delete a focus log

| Item | Contract |
|---|---|
| Method and route | `DELETE /api/logs/:id` |
| Path parameter | `id` is the integer primary-key identifier of the log. |
| Request body | None |
| Success response | Empty body. |
| Status codes | `204 No Content`; `404 Not Found` when the identifier does not exist. |

All SQL statements use placeholders rather than interpolating request values into SQL text. The backend also returns a useful validation message for malformed create and update requests, which the frontend displays as form feedback.

## 3. Database Design

The application uses SQLite through `better-sqlite3`. On first startup, `server.js` creates `focus-log.db` beside the server file and executes a `CREATE TABLE IF NOT EXISTS` statement. SQLite is file-based, so no separate database server or connection string is required for local development.

The implemented application has one domain table, `focus_logs`. The assignment brief asks for at least two entities in its generic example; documenting a fictional second collection would be inaccurate. The table below is the actual schema used by this repository.

### 3.1 `focus_logs`

| Field | SQLite type | Constraints | Purpose |
|---|---|---|---|
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Stable identifier used by update and delete routes. |
| `task` | `TEXT` | `NOT NULL`; trimmed value must be non-empty | The work activity being recorded. |
| `minutes` | `INTEGER` | `NOT NULL`; greater than 0 and no more than 1440 | Duration of the focus session. |
| `energy` | `TEXT` | `NOT NULL`; restricted to `Low`, `Steady`, or `High` | Self-reported energy level. |
| `logged_at` | `TEXT` | `NOT NULL`; defaults to `CURRENT_TIMESTAMP` | Creation timestamp used for history ordering. |

There are no foreign keys or relationships because the MVP intentionally stores independent session records for one user. Authentication, users, projects, and analytics were excluded to keep the first version focused on reliable CRUD behavior. If multi-user support is added later, a `users` entity would own many `focus_logs` through a `user_id` foreign key; that relationship does not exist in the current code and is not represented here as if it did.

### 3.2 Persistence and integrity

The server enables SQLite write-ahead logging with `PRAGMA journal_mode = WAL`. The database-level `CHECK` constraints provide a second line of defense after the JavaScript validation layer. The `.gitignore` excludes the database file and its WAL artifacts, so local activity data is not committed to Git.

## 4. Deployment Documentation

### 4.1 Local setup

The following steps start the backend from a clean clone. Node.js 18 or later is recommended because the project uses modern JavaScript runtime behavior and native `better-sqlite3` installation.

```bash
git clone https://github.com/Haritrivenialeti20/Project-Engineering-crud.git
cd Project-Engineering-crud/Milestone\ 09/Challenge\ 09/backend
npm install
cp .env.example .env
npm start
```

The server listens at `http://localhost:3000` by default. The only environment variable is:

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `3000` | TCP port used by the Express server. |

The frontend has no package installation or build step. In a second terminal, serve the frontend directory with any static file server:

```bash
cd Project-Engineering-crud/Milestone\ 09/Challenge\ 09/frontend
python3 -m http.server 8080
```

Open `http://localhost:8080`. The frontend requests the API from `http://localhost:3000` unless a deployment-specific `window.BACKEND_URL` value is supplied before `app.js` executes.

### 4.2 Verification

Check the backend health endpoint:

```bash
curl http://localhost:3000/health
```

Expected response:

```json
{ "status": "ok" }
```

The repository also contains a repeatable CRUD smoke test. With the backend running, execute:

```bash
cd Project-Engineering-crud/Milestone\ 09/Challenge\ 09/backend
./test-crud.sh
```

The test creates a record, reads the collection, updates the record, deletes it, and asserts that the delete operation returns HTTP 204.

### 4.3 Deployment targets

For a hosted deployment, configure the backend as a Render Web Service with the root directory set to `Milestone 09/Challenge 09/backend`, build command `npm install`, start command `npm start`, and environment variable `PORT=3000` if the platform requires it. Configure the frontend as a static site on Netlify or GitHub Pages using `Milestone 09/Challenge 09/frontend` as the publish directory. Before publishing the frontend, replace the local API base URL with the deployed Render URL.

This submission documents the deployment pattern but does not claim live frontend or backend URLs that were not supplied. The public source repository and demo video are the verifiable submission artifacts.

## 5. Codebase Structure

The relevant project tree is shown below. Paths and descriptions correspond to files that exist in the repository.

```text
Milestone 09/Challenge 09/
├── .gitignore                 ← Excludes secrets, dependencies, and SQLite runtime files
├── README.md                  ← Product overview, routes, local run notes, and submission links
├── backend/
│   ├── .env.example           ← PORT environment-variable template; contains no secret
│   ├── package.json           ← Backend scripts and Express/SQLite dependencies
│   ├── package-lock.json      ← Reproducible npm dependency resolution
│   ├── server.js              ← Express setup, SQLite schema, validation, and API routes
│   └── test-crud.sh            ← Smoke test covering create, read, update, and delete
├── frontend/
│   ├── index.html             ← Browser document and form/list structure
│   ├── app.js                 ← Fetch calls, rendering, loading/error state, and CRUD actions
│   └── styles.css             ← Responsive visual system and component styling
└── docs/
    ├── architecture.mmd      ← Source for the project-specific architecture diagram
    ├── architecture.png     ← Rendered diagram used in this PDF
    └── technical-documentation.md ← Source document for this PDF
```

The separation is intentionally simple. Backend concerns remain in `server.js` for this small MVP, while the frontend keeps network behavior and DOM rendering in `app.js`. If the application grows, the next maintainability step would be splitting routes, validation, and database access into separate backend modules without changing the public API contract documented above.

## References

[1]: https://github.com/Haritrivenialeti20/Project-Engineering-crud "Focus Log source repository"

[2]: https://nodejs.org/en/docs "Node.js documentation"

[3]: https://expressjs.com/en/4x/api.html "Express 4 API reference"
