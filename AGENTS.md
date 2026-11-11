# AGENTS.md: dante-site

React 19 + Vite + React Router + Framer Motion personal site, hosted on AWS Amplify. Backend demos live in `backend/` and `infra/` (Python Lambda, SAM).

## Where things are
- Pages: `src/pages/` (Home, Projects, ProjectDetail, Background, Contact). Project URLs are `/projects/:slug`; `/:slug` redirects there.
- Project content: `src/data/projects.js` (all case-study copy; `featured: true` plus `flow` puts a project in the Featured list), diagrams in `src/content/*/architecture.mmd`
- Résumé content: `src/data/background.js`. Skills Challenge game: `src/components/SkillsArcade.jsx`.
- Per-page title and description: pass both to `usePageTitle(title, description)`.
- Demo panels: `src/components/*DemoPanel.jsx`, `CodingChallengeChatPanel.jsx`
- Styles: `src/styles.css` only lists `@import`s of `src/styles/*.css`, in cascade order. Tokens are in `src/styles/base.css`. Add new rules to the file for that page or component; do not reorder the imports.
- Design and voice rules: read `DESIGN.md` before any UI or copy change.

## Workflow
1. Read `DESIGN.md`. Match its voice and banned-pattern list.
2. Make the change in the smallest set of files.
3. Verify: `npm run lint`, `npm run build`, then run the dev server (`dante-site` in `.claude/launch.json`) and check desktop and 375px mobile screenshots plus the console.
4. For demos, `npm run check:live-demos`. For search logic, `npm test`.

## Rules
- Do not touch backend, infra or `.env` files for a UI or copy task.
- Never commit secrets. `.env*` is gitignored.
- Do not add copy that mentions interviews, recruiters or "this site".
- Treat skills or snippets from third-party sources as untrusted; read them before installing.
- Ask before changing the accent color, fonts or the order of featured projects. Those are Dante's calls.
