# Feature Specification: Smart Task Assignment

## Overview
Implement an automated system that assigns tasks (rows) to users based on their defined skillsets and availability/schedule.

## Requirements
1.  **User Skillsets:** Extend the `profiles` table to include a `skills` (jsonb) column.
2.  **Task Requirements:** Add a `required_skills` (jsonb) column to `sheet_rows`.
3.  **Assignment Engine:** A function or action that:
    *   Identifies the best matching agent for a new row.
    *   Considers current workload.
    *   Automatically updates the `owner` field.
4.  **UI:**
    *   Profile setting to manage individual skills.
    *   Ability to tag rows with required skills.

## Implementation Plan (Orchestrator Workflow)
1.  **PM Phase:** Create detailed task list.
2.  **Architect Phase:** Design the matching algorithm and DB schema changes.
3.  **Dev Phase:** Implement the backend logic and frontend UI components.
4.  **QA Phase:** Verify assignments happen correctly based on skill overlap.
