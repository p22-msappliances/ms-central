# GEMINI.md - MS Appliances Ops Hub (GridForge)

## Project Overview
**MS Appliances Ops Hub** (internal name: **GridForge**) is a Smartsheet-inspired operations workspace built for MS Appliances. It provides a highly interactive and customizable interface for managing business processes across multiple departments.

### Key Modules
- **Sales Pipeline:** Track deals and leads.
- **Customer Service:** Manage support tickets and inquiries.
- **Return Authorizations (RA):** Process equipment returns.
- **Return For Credit (RFC):** Handle financial returns.
- **Damage Allowance (DA):** Manage damage claims.
- **Smart Assignment:** An automated engine that assigns tasks/rows to agents based on skills and current workload.

## Technical Stack
- **Framework:** Next.js 16.2.3 (App Router) with React 19.2.4.
- **Language:** TypeScript.
- **Database & Auth:** Supabase (PostgreSQL) with `@supabase/ssr`.
- **UI Components:** [Mantine v9](https://mantine.dev/), [shadcn/ui](https://ui.shadcn.com/) style primitives.
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/blog/tailwindcss-v4-alpha), Mantine Styles.
- **Drag & Drop:** `@hello-pangea/dnd`.

## Architecture & Data Flow
- **Unified State:** The application uses a "Workspace Snapshot" pattern. The `getWorkspaceSnapshot` function in `src/lib/data.ts` fetches all necessary data (user, profile, departments, modules, sheets, rows, columns, metrics) in a single server-side call.
- **Server Components:** Most views are Server Components that pass data down to client-side "Shell" components (e.g., `WorkspaceShell`).
- **Supabase Integration:** 
  - Server-side: `src/lib/supabase-server.ts` provides `getServerSupabaseClient`.
  - Client-side: `src/lib/supabase.ts` provides `createBrowserSupabaseClient`.
- **Mock Data:** If Supabase environment variables are missing, the app automatically falls back to mock data from `src/lib/mock-data.ts`.

## Development Conventions

### Next.js 16 / React 19 Warning
This project uses a cutting-edge version of Next.js with breaking changes. Refer to `AGENTS.md` and `node_modules/next/dist/docs/` for specific guidance. Avoid assuming standard Next.js 14/15 patterns without verification.

### Core Data Structures (`src/lib/types.ts`)
- `SheetColumn`: Defines the schema of a sheet (kind: `text`, `status`, `person`, `timeline`, `progress`, etc.).
- `SheetRow`: Contains a `cells` object where keys match `SheetColumn.key`.
- `WorkspaceSnapshot`: The root object for the application state.

### Database Migrations
Migrations are located in `supabase/migrations/`.
- `001-006`: Core workspace, auth, and module features.

### UI & Components
- Use Mantine for complex components (AppShell, Notifications, Modals).
- Use shadcn-style primitives in `src/components/ui` for basic components (Button, Card).
- Icons: Use `@tabler/icons-react`.

## Key Commands
- `npm run dev`: Starts the development server.
- `npm run build`: Builds the application for production.
- `npm run lint`: Runs ESLint for code quality checks.

## Important Directories
- `src/app`: Next.js App Router pages and layouts.
- `src/app/f/[id]`: Public-facing forms linked to sheets.
- `src/components`: React components (shells, providers, ui).
- `src/lib`: Core logic, data fetching, types, and utilities.
- `project-specs`: Technical specifications and architectural documentation.

## Rules of Engagement
- **Supabase Tasks:** For any database, auth, or storage task, you MUST load and follow the rules in `.gemini/supabase-agent-skills.md`.
- **Tool Usage:** Prioritize using the active Supabase MCP server to inspect the database before proposing changes.

# Next.js: 
- **ALWAYS read docs before codingBefore any Next.js work** find and read the relevant doc in `node_modules/next/dist/docs/`. Your training data is outdated — the docs are the source of truth.
