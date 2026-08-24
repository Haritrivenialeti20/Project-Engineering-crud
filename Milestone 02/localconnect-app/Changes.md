# LocalConnect Product Improvement

## Product review

LocalConnect already contained a neighborhood feed, issue reporting, workplace-style task assignment, metrics, and a leaderboard. The feed and issue workflow align with residents' needs because they help neighbors share updates and surface local problems. The assigned task workflow and activity-score/leaderboard framing are less aligned: they introduce corporate productivity language and competition where the product needs lightweight communication and coordination.

## Improvements implemented

This change keeps the useful feed and issue concepts while replacing the dashboard's productivity framing with two resident-first workflows:

1. **Neighborhood Alerts** let a resident report a local problem with a title and location/detail. Each alert has a visible Open or Resolved state, and neighbors can mark an issue resolved or reopen it.
2. **Community Events** let residents create a simple event with a date and location. Neighbors can select “I’m joining,” which immediately updates the attendee count and makes participation visible.

Both workflows use the existing React/Vite structure and browser `localStorage` for a resilient demo experience without adding another service or unnecessary schema complexity. Existing routes remain available for the feed, issues, tasks, and leaderboard while the home dashboard now answers the needs of neighborhood residents first.

## Why this improves the product

The new dashboard helps residents coordinate real-world activities and communicate the status of local issues. It replaces abstract activity scoring with clear, local outcomes: an alert is either open or resolved, and an event has a date, place, and visible neighbors joining. The interface is responsive and uses native form controls for accessible interaction.

## Deployment and verification

The frontend production build passes from `client` with `npm install` followed by `npm run build`. The committed `client/dist` output can be served as a static site from the public GitHub repository. The server remains compatible with the existing PostgreSQL/Prisma setup and is included as source for deployment to a managed Node host with a PostgreSQL connection string.

- Frontend source/build: https://github.com/Haritrivenialeti20/Project-Engineering-crud/tree/challenge-2-localconnect-improvement/Milestone%2002/localconnect-app/client
- Backend source/deployment entrypoint: https://github.com/Haritrivenialeti20/Project-Engineering-crud/tree/challenge-2-localconnect-improvement/Milestone%2002/localconnect-app/server

The challenge environment does not provide credentials for Vercel, Netlify, Render, Railway, Neon, or Supabase, so external hosted deployment cannot be claimed from this workspace. The PR description calls out these source links rather than presenting a misleading hosted URL.
