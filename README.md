# TaskDock

A small task manager built with React, Vite, and plain CSS. Add tasks, check them off, delete them, and filter by status. Tasks are saved in this browser’s localStorage; there is no backend or account.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

## Checks and production preview

```sh
npm run lint
npm run build
npm run preview
```

The production build is written to `dist/`.

## Code guide

- `src/App.jsx`: task state, localStorage, form, filters, counts, and small UI components.
- `src/App.css`: dashboard layout and component styles, including mobile layouts.
- `src/index.css`: shared typography, resets, and keyboard focus styles.
- `index.html` and `public/favicon.svg`: browser tab details.

Tasks start empty. Saved records are validated when loaded, and invalid or unreadable data falls back to an empty list. If saving fails, the app displays a message and keeps working in memory. Storage is specific to this browser and site address; clearing browser data removes saved tasks.
Testing Jenkins CI/CD