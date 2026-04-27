# Smart Task Assignment Development Tasks

## Specification Summary
**Original Requirements**: 
1. "User Skillsets: Extend the `profiles` table to include a `skills` (jsonb) column."
2. "Task Requirements: Add a `required_skills` (jsonb) column to `sheet_rows`."
3. "Assignment Engine: A function or action that: Identifies the best matching agent for a new row. Considers current workload. Automatically updates the `owner` field."
4. "UI: Profile setting to manage individual skills. Ability to tag rows with required skills."

**Technical Stack**: Next.js (TypeScript), Supabase, Tailwind CSS (per existing project structure, although the prompt mentioned Vanilla CSS for new apps, this is an existing app).
**Target Timeline**: N/A

## Development Tasks

### [ ] Task 1: Database Schema Migration
**Description**: Create a new Supabase migration to add `skills` to `profiles` and `required_skills` to `sheet_rows`.
**Acceptance Criteria**: 
- `profiles` table has `skills` column (jsonb, default '[]').
- `sheet_rows` table has `required_skills` column (jsonb, default '[]').
- Migration runs successfully.

**Files to Create/Edit**:
- supabase/migrations/007_smart_assignment.sql

### [ ] Task 2: Assignment Engine Logic
**Description**: Implement `assignRowToAgent` in `src/app/actions.ts`.
**Acceptance Criteria**:
- The function finds agents whose `skills` overlap with the row's `required_skills`.
- Among matching agents, it selects the one with the least current workload (number of owned rows).
- It updates the `owner` field of the row in the database.
- Handles cases where no skills match (e.g., assign to a default or leave unassigned).

**Files to Create/Edit**:
- src/app/actions.ts

### [ ] Task 3: UI - Profile Skills Management
**Description**: Add a UI component/section in the profile settings to manage user skills.
**Acceptance Criteria**:
- Users can add and remove skills from their profile.
- Skills are persisted to the `profiles` table.

**Files to Create/Edit**:
- src/components/profile-settings.tsx (or relevant profile component)

### [ ] Task 4: UI - Row Skills Tagging
**Description**: Update the row editing UI to allow tagging rows with `required_skills`.
**Acceptance Criteria**:
- Users can add/remove required skills for a specific row.
- `required_skills` are persisted to `sheet_rows`.

**Files to Create/Edit**:
- src/components/workspace-shell.tsx (or relevant row editor component)

### [ ] Task 5: Integration & Automation
**Description**: Trigger the assignment engine when a new row is created or when required skills are updated.
**Acceptance Criteria**:
- Creating a new row with skills automatically assigns an owner if a match is found.
- Updating required skills on an unowned row triggers re-assignment.

**Files to Create/Edit**:
- src/app/actions.ts

## Quality Requirements
- [ ] Type safety for jsonb columns (use `string[]`).
- [ ] Error handling for database operations.
- [ ] No background processes in any commands.
- [ ] Mobile responsive design for UI updates.
- [ ] Verification through manual or automated tests.

## Technical Notes
**Development Stack**: Next.js, Supabase, TypeScript.
**Special Instructions**: Follow existing patterns in `src/app/actions.ts` and `src/lib/supabase.ts`.
