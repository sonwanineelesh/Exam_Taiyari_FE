# Paperwork: frontend

React 18 + Vite + React Router. No UI library; plain CSS.

## Run

    npm install
    npm run dev          # http://localhost:5173

Development and production builds use the deployed Render API by default. To use local sample data
instead, set `VITE_USE_MOCK=true` in `.env.development`. To use a local Spring Boot API, set
`VITE_API_BASE_URL=http://localhost:8080` and `VITE_USE_MOCK=false`; the local Vite proxy is configured
for that host.

Production builds use the deployed API configured in `.env.production`. For another API host, set
`VITE_API_BASE_URL` and `VITE_USE_MOCK=false` in the frontend host's build environment. The backend
must allow the deployed frontend origin through CORS.

## Screens

- `/` exam list with search and category filter
- `/exams/:slug` pattern, syllabus tree, previous papers, practice tests
- `/test/:id` test player: timer, palette, flag, clear, autosave and resume
- `/result/:attemptId` score, topic breakdown, answer review with explanations
- `/dashboard` accuracy by topic and past attempts

## Backend contract

See the comment at the top of `src/api/client.js`. In real mode grading must happen on the server;
`GET /api/tests/{id}` must not include correct answers. The backend provides sample SSC CHSL syllabus
and practice quizzes; no previous papers are currently seeded.
