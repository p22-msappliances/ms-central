# Smart Task Assignment Technical Architecture & UX Foundation

## 🏗️ Technical Architecture

### Database Schema
**Migration File**: `supabase/migrations/007_smart_assignment.sql`
- **Table `profiles`**:
  - `skills`: `jsonb` DEFAULT '[]'::jsonb
- **Table `sheet_rows`**:
  - `required_skills`: `jsonb` DEFAULT '[]'::jsonb

### Assignment Logic
**Function**: `assignRowToAgent(rowId: string)` in `src/app/actions.ts`
1. **Input**: `rowId` of the row to be assigned.
2. **Step 1**: Fetch row details (specifically `required_skills`).
3. **Step 2**: Fetch all profiles.
4. **Step 3**: Filter profiles where `skills` contains at least one of the `required_skills`.
5. **Step 4**: For each filtered profile, count rows in `sheet_rows` where `owner` matches the profile ID.
6. **Step 5**: Select the profile with the lowest count.
7. **Step 6**: Update `sheet_rows.owner` with the selected profile ID.
8. **Edge Case**: If no matching profiles, leave `owner` as NULL.

### Component Architecture
- **`ProfileSkillsEditor`**: A reusable component for managing a list of strings (skills).
- **`RowSkillsEditor`**: A popover or inline component in the sheet view to tag rows.
- **`AssignmentStatus`**: A visual indicator showing if a row is assigned and to whom.

## 🎨 UX Structure

### Information Architecture
- **Profile**: Skills added to "User Preferences" or "Expertise" section.
- **Sheet**: "Required Skills" column added to the table view.

### Interaction Patterns
- **Skills Management**: Use a tag-style input where users can type a skill and press Enter, or select from a predefined list if available.
- **Feedback**: When a row is assigned, the "Owner" column should update smoothly.

## 💻 Developer Implementation Guide

### Priority Order
1. **Schema**: Run migration 007.
2. **Logic**: Implement the assignment engine in `actions.ts`.
3. **UI - Profile**: Add skills management to the profile page.
4. **UI - Sheet**: Add skills tagging to the workspace.
5. **Automation**: Connect the logic to row creation/update.

### Type Safety
```typescript
interface Profile {
  id: string;
  skills: string[];
}

interface SheetRow {
  id: string;
  owner: string | null;
  required_skills: string[];
}
```
