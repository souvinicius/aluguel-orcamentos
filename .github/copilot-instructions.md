# Copilot Instructions for AI Agents

## Project Overview
- This is a Next.js project using the `/app` directory structure, bootstrapped with `create-next-app`.
- UI components are organized under `src/components/ui/` and follow a modular, reusable pattern. Custom components (e.g., `Navbar.tsx`) are also in this directory.
- Application logic and hooks are in `src/app/hooks/` (e.g., `useEquipamentos.ts`).
- Supabase is used for backend integration, with the client configured in `src/app/lib/supabaseClient.ts`.
- Utility functions are in `src/components/lib/utils.ts`.

## Key Patterns & Conventions
- **Component Structure:** Prefer colocating UI components in `src/components/ui/`. Use functional React components with TypeScript.
- **Styling:** Global styles are in `src/app/globals.css`. Component-level styles are handled via className props and utility classes.
- **Data Fetching:** Use hooks in `src/app/hooks/` for data access and state management. Supabase is the primary backend.
- **Routing:** Uses Next.js App Router (`/app` directory). Pages are defined in `src/app/` (e.g., `page.tsx`).
- **Configuration:** Project-wide config files include `next.config.ts`, `tsconfig.json`, and `eslint.config.mjs`.

## Developer Workflows
- **Development:** Start with `npm run dev` (or `yarn dev`, `pnpm dev`, `bun dev`).
- **Adding UI Components:** Use `npx shadcn@latest add <component>` to scaffold new UI components in `src/components/ui/`.
- **Linting:** Run `npx eslint .` to check code quality.
- **Type Checking:** Use `npx tsc --noEmit` for static type checks.
- **Version Control:** Use Git with `main` as the default branch.

## Integration Points
- **Supabase:** All backend/database interactions should use the client in `src/app/lib/supabaseClient.ts`.
- **External UI Library:** Many UI components are based on [shadcn/ui](https://ui.shadcn.com/). Follow their conventions for extending or customizing components.

## Examples
- To add a new dialog component: `npx shadcn@latest add dialog` (creates/updates `src/components/ui/dialog.tsx`).
- To fetch data: Create a hook in `src/app/hooks/` and use Supabase client for queries.

## References
- [Next.js App Router Docs](https://nextjs.org/docs/app)
- [shadcn/ui Docs](https://ui.shadcn.com/docs)
- [Supabase JS Docs](https://supabase.com/docs/reference/javascript)

---

**For AI agents:**
- Follow the file structure and conventions above.
- Prefer updating or extending existing patterns over introducing new ones unless necessary.
- Reference this file and the README for project-specific context before making major changes.
