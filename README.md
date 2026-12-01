# Paperwork: frontend

React 18 + Vite + React Router. No UI library; plain CSS.

## Run

    npm install
    npm run dev          # http://localhost:5173

By default it runs on built-in **sample data** (`VITE_USE_MOCK=true` in `.env`), so you can try the
whole flow without the backend. To use the Spring Boot API, set `VITE_USE_MOCK=false`; requests to
`/api/*` are proxied to `http://localhost:8080`.

## Screens

- `/` exam list with search and category filter
- `/exams/:slug` pattern, syllabus tree, previous papers, practice tests
- `/test/:id` test player: timer, palette, flag, clear, autosave and resume
- `/result/:attemptId` score, topic breakdown, answer review with explanations
- `/dashboard` accuracy by topic and past attempts

## Backend contract

See the comment at the top of `src/api/client.js`. In real mode grading must happen on the server;
`GET /api/tests/{id}` must not include correct answers.
