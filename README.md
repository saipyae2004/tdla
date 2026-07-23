# TDLA

A task management web app for teams. Built with React and Firebase.

**Live:** [tdla-9f54f.web.app](https://tdla-9f54f.web.app)

## Features

- Email/password authentication
- Tasks with status, priority, due dates, and assignees
- Projects to organize tasks by team or initiative
- Search and filter by status, project, and priority
- Dashboard with at-a-glance stats and upcoming work
- Completion stats with status and priority breakdowns
- Real-time sync across devices
- Per-user data isolation enforced by Firestore security rules
- AI assistant that answers questions about your workspace and creates tasks from natural language ("add a high-priority task to finish the report by Friday")

## Tech stack

- **React 19** with Vite
- **Firebase Auth** for sign-in
- **Cloud Firestore** for live data
- **Firebase Hosting** for deployment
- **Cloudflare Worker + Gemini API** for the AI assistant (API key never touches the client; Firebase ID tokens verified server-side)
- Plain CSS with custom design system (no UI library)

## Run locally

```bash
npm install
npm run dev
```

The dev server runs at http://localhost:5173. It talks to the live Firestore instance, so any changes you make are real.

## Build for production

```bash
npm run build
```

Outputs to `dist/`.

## AI assistant setup (one-time)

The assistant runs on a free Cloudflare Worker calling Google's Gemini API —
both have free tiers, so it costs nothing. Get a free API key at
https://aistudio.google.com/apikey (no card needed).

```bash
cd worker
npm install
npx wrangler login                       # opens browser, free Cloudflare account
npx wrangler deploy                      # prints your Worker URL
npx wrangler secret put GEMINI_API_KEY   # paste your key when prompted
cd ..
```

Then paste the printed Worker URL into `CHAT_URL` in `src/components/Assistant.jsx`.

How it works: the React app sends the chat history plus a compact snapshot of the
user's tasks to the Worker, with the signed-in user's Firebase ID token. The
Worker verifies the token against Google's public keys, then calls Gemini with a
`create_task` tool definition; any tool calls are returned to the client as
structured actions and executed through the existing Firestore helpers — so
writes still pass through the security rules.

## Deploy

```bash
npx firebase deploy
```

Pushes `dist/` to Firebase Hosting and `firestore.rules` to Firestore. The
assistant backend deploys separately with `npx wrangler deploy` from `worker/`.

## Project structure

```
src/
├── App.jsx              # Routes between landing, auth, and app shell
├── firebase.js          # Firebase init
├── firestore.js         # Firestore CRUD helpers
├── data.js              # Shared constants and helpers
├── hooks/
│   ├── useAuth.js       # Current user
│   └── useCollection.js # Live Firestore collection
└── components/
    ├── Landing.jsx
    ├── Auth.jsx
    ├── AppShell.jsx
    ├── Sidebar.jsx
    ├── Dashboard.jsx
    ├── Tasks.jsx
    ├── TaskCard.jsx
    ├── TaskModal.jsx
    ├── Projects.jsx
    ├── ProjectModal.jsx
    ├── Stats.jsx
    ├── DonutChart.jsx
    └── Icons.jsx
```

## License

MIT
