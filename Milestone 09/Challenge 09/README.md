# Focus Log

## What It Is
Focus Log is a full-stack web app for recording focused work sessions with a task name, duration, and energy level.

## The Problem It Solves
I often finish a study or build session without remembering where my time went, which makes it hard to plan the next block of work. Focus Log gives me a quick, private record that survives refreshes, so I can see what I actually focused on and start the next session with context.

## What I Intentionally Excluded
- **User authentication:** this is a single-user MVP; adding sessions or JWT would increase operational complexity before the core logging workflow is validated.
- **Analytics dashboards:** the first version prioritizes fast entry and reliable CRUD operations instead of adding charts before enough history exists to make them useful.

## Tech Stack
The backend uses Node.js, Express, CORS, and SQLite through `better-sqlite3`. The frontend uses semantic HTML, vanilla JavaScript, and CSS with no build step.

## API Routes
| Operation | Method | Route |
|---|---:|---|
| Health check | GET | `/health` |
| Create | POST | `/api/logs` |
| Read | GET | `/api/logs` |
| Update | PUT | `/api/logs/:id` |
| Delete | DELETE | `/api/logs/:id` |

## Run Locally
```bash
cd backend
npm install
npm start
```

Serve the `frontend` directory with any static server, then open it in a browser. The default API URL is `http://localhost:3000`; set `window.BACKEND_URL` before `app.js` if the backend is deployed elsewhere.

## Deployment Notes
Deploy `backend` as a Render Web Service with build command `npm install` and start command `npm start`. Deploy `frontend` to Netlify or GitHub Pages. No `.env` file is committed.

## Verification
The backend includes `backend/test-crud.sh`, a repeatable smoke test for create, read, update, and delete. Run it while the API is listening on port 3000.

## Submission Links
- Live frontend: pending deployment
- Live backend: pending deployment
- Pull request: https://github.com/Haritrivenialeti20/Project-Engineering-crud/pull/1
- Demo video: [Focus Log CRUD Demo](https://drive.google.com/file/d/11yIiri6QLWHIrIbYGnHO9Uy4iGY1tt8w/view?usp=drivesdk)
