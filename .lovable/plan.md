

# Flow Review: Jury Assignment, Team Registration, and Evaluation Issues

## Critical Issues Found

### Issue 1: No Admin UI for Jury Assignments (MISSING FEATURE)

The `jury_assignments` table exists in the database with columns `user_id`, `domain_id`, and `hackathon_id`, but there is NO admin page to assign jury members to domains. Without this, the jury cannot see any submissions because `useJuryPendingSubmissions` filters by `jury_assignments` to find which domains the jury should evaluate.

**Fix:** Create a new `AdminJuryAssignments` page where admin can:
- Select an approved jury user from a dropdown
- Select a hackathon and domain
- Create/delete assignments
- View current assignments in a table

This requires a new file, a new route in `App.tsx`, and a new sidebar link.

### Issue 2: Jury Cannot Reject Submissions (RLS BUG)

In `JuryEvaluations.tsx` line 112-114, the jury calls:
```
supabase.from("submissions").update({ status: "rejected" }).eq("id", currentSub.id)
```
But the UPDATE policy on `submissions` is: `is_team_member(auth.uid(), team_id)`. Jury members are NOT team members, so this update **silently fails** or throws an RLS error. The rejection flow is completely broken.

**Fix:** Add a new RLS policy on `submissions` allowing jury to update status:
```sql
CREATE POLICY "Jury can update submission status in their domain"
ON public.submissions FOR UPDATE TO authenticated
USING (EXISTS (
  SELECT 1 FROM teams t
  WHERE t.id = submissions.team_id
  AND is_jury_for_domain(auth.uid(), t.domain_id)
))
WITH CHECK (EXISTS (
  SELECT 1 FROM teams t
  WHERE t.id = submissions.team_id
  AND is_jury_for_domain(auth.uid(), t.domain_id)
));
```

### Issue 3: Student in Multiple Hackathons - No Team Switcher

`StudentTeam` and `StudentDashboard` call `useMyTeam()` without a `hackathonId`, so only the first team is shown. If a student participates in multiple hackathons, they can only see/manage their first team.

**Fix:** Add a hackathon selector dropdown at the top of `StudentTeam`, `StudentDashboard`, and `StudentSubmissions` when the student has teams in multiple hackathons. Store selection in state and pass `hackathonId` to `useMyTeam()`.

### Issue 4: Storage Access for Jury PPT Downloads

The `submissions` bucket is private. When jury calls `createSignedUrl()`, the signed URL generation requires the user to have storage access. Default Supabase storage policies may not grant jury access to create signed URLs for files they didn't upload.

**Fix:** Add a storage policy on the `submissions` bucket allowing authenticated users to read files (or specifically jury users). Alternatively, use a database function or edge function for file access.

---

## Implementation Plan

### Step 1: Database Migration
- Add RLS policy for jury to update submissions in their domain
- Add storage policy for jury to read submission files

```sql
-- Allow jury to update submission status for teams in their domain
CREATE POLICY "Jury can update submission status in their domain"
ON public.submissions FOR UPDATE TO authenticated
USING (EXISTS (
  SELECT 1 FROM teams t
  WHERE t.id = submissions.team_id
  AND is_jury_for_domain(auth.uid(), t.domain_id)
))
WITH CHECK (EXISTS (
  SELECT 1 FROM teams t
  WHERE t.id = submissions.team_id
  AND is_jury_for_domain(auth.uid(), t.domain_id)
));
```

### Step 2: Create Admin Jury Assignments Page
**New file:** `src/pages/admin/AdminJuryAssignments.tsx`
- Dropdown to select hackathon
- Dropdown to select an approved jury user (filtered from `user_roles` where role = 'jury' and approved = true, joined with profiles)
- Dropdown to select domain (filtered by selected hackathon)
- "Assign" button to create a `jury_assignments` record
- Table showing existing assignments with delete capability

### Step 3: Add Route and Sidebar Link
- Add route in `App.tsx`: `/admin/jury-assignments` pointing to `AdminJuryAssignments`
- Add sidebar link in `AppSidebar.tsx` for admin: "Jury Assignments" with `ClipboardCheck` icon

### Step 4: Add Data Hooks
In `src/hooks/useData.ts`:
- `useJuryAssignments(hackathonId?)` - fetch all jury assignments with domain and profile info
- `useCreateJuryAssignment()` - create a new assignment
- `useDeleteJuryAssignment()` - delete an assignment
- `useApprovedJuryUsers()` - fetch approved jury users for the dropdown

### Step 5: Add Hackathon Switcher for Multi-Team Students
In `StudentDashboard.tsx`, `StudentTeam.tsx`, `StudentSubmissions.tsx`:
- Check if student has teams in multiple hackathons via `allTeams`
- If yes, show a hackathon selector dropdown at the top
- Pass selected hackathon ID to `useMyTeam(hackathonId)`

---

## Files to Create
- `src/pages/admin/AdminJuryAssignments.tsx` - New admin page for jury domain assignments

## Files to Modify
- `src/hooks/useData.ts` - Add jury assignment hooks
- `src/App.tsx` - Add jury assignments route
- `src/components/layout/AppSidebar.tsx` - Add sidebar link
- `src/pages/student/StudentDashboard.tsx` - Add hackathon switcher
- `src/pages/student/StudentTeam.tsx` - Add hackathon switcher
- `src/pages/student/StudentSubmissions.tsx` - Add hackathon switcher

## Database Migration
- Add jury UPDATE policy on `submissions` table
- Add storage READ policy on `submissions` bucket for authenticated users

