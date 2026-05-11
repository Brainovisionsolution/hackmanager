import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { fetchApi } from "@/integrations/api";

function useRealtimeInvalidation() {} // Disabled local websockets for now

// ============ HACKATHONS ============
export function useHackathons() {
  return useQuery({
    queryKey: ["hackathons"],
    queryFn: () => fetchApi("/hackathons"),
  });
}
export function useCreateHackathon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: any) => fetchApi("/hackathons", { method: "POST", body: JSON.stringify(values) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["hackathons"] }),
  });
}
export function useUpdateHackathon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...values }: any) => fetchApi(`/hackathons/${id}`, { method: "PUT", body: JSON.stringify(values) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["hackathons"] }),
  });
}

// ============ DOMAINS ============
export function useDomains(hackathonId?: string) {
  return useQuery({
    queryKey: ["domains", hackathonId],
    queryFn: () => fetchApi(`/domains${hackathonId ? `?hackathon_id=${hackathonId}` : ''}`),
  });
}
export function useCreateDomain() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: any) => fetchApi("/domains", { method: "POST", body: JSON.stringify(values) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["domains"] }),
  });
}
export function useDeleteDomain() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => fetchApi(`/domains/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["domains"] }),
  });
}

// ============ PHASES ============
export function usePhases(hackathonId?: string) {
  return useQuery({
    queryKey: ["phases", hackathonId],
    queryFn: () => fetchApi(`/phases${hackathonId ? `?hackathon_id=${hackathonId}` : ''}`),
  });
}
export function useCreatePhase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: any) => fetchApi("/phases", { method: "POST", body: JSON.stringify(values) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["phases"] }),
  });
}
export function useUpdatePhase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...values }: any) => fetchApi(`/phases/${id}`, { method: "PUT", body: JSON.stringify(values) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["phases"] }),
  });
}
export function useDeletePhase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => fetchApi(`/phases/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["phases"] }),
  });
}

// ============ JOIN REQUESTS ============
export function useJoinRequests(hackathonId?: string) {
  return useQuery({
    queryKey: ["join-requests", hackathonId],
    queryFn: () => fetchApi(`/join-requests${hackathonId ? `?hackathon_id=${hackathonId}` : ''}`),
  });
}
export function useMyJoinRequests() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["my-join-requests", user?.id],
    enabled: !!user,
    queryFn: () => fetchApi("/my-join-requests"),
  });
}
export function useCreateJoinRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (hackathonId: string) => fetchApi("/join-requests", { method: "POST", body: JSON.stringify({ hackathon_id: hackathonId }) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-join-requests"] });
      qc.invalidateQueries({ queryKey: ["join-requests"] });
    },
  });
}
export function useCancelJoinRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => fetchApi(`/join-requests/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-join-requests"] });
      qc.invalidateQueries({ queryKey: ["join-requests"] });
    },
  });
}
export function useUpdateJoinRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...rest }: any) => fetchApi(`/join-requests/${id}`, { method: "PUT", body: JSON.stringify(rest) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["join-requests"] });
      qc.invalidateQueries({ queryKey: ["my-join-requests"] });
    },
  });
}

// ============ TEAMS ============
export function useTeams(hackathonId?: string) {
  return useQuery({
    queryKey: ["teams", hackathonId],
    queryFn: () => fetchApi(`/teams${hackathonId ? `?hackathon_id=${hackathonId}` : ''}`),
  });
}
export function useMyTeam(hackathonId?: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["my-team", user?.id, hackathonId],
    enabled: !!user,
    queryFn: () => fetchApi(`/my-team${hackathonId ? `?hackathon_id=${hackathonId}` : ''}`),
  });
}

// ============ ADMIN USERS ============
export function useAllUsersWithRoles() {
  return useQuery({
    queryKey: ["admin-users"],
    queryFn: () => fetchApi("/users/roles"),
  });
}
export function useApproveRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (roleId: string) => fetchApi(`/users/roles/${roleId}/approve`, { method: "PUT" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });
}
export function useRejectRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (roleId: string) => fetchApi(`/users/roles/${roleId}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });
}

// ============ SUBMISSIONS ============
export function useSubmissions(teamId?: string) {
  return useQuery({
    queryKey: ["submissions", teamId],
    enabled: !!teamId,
    queryFn: () => fetchApi(`/submissions?team_id=${teamId}`),
  });
}
export function useCreateSubmission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: any) => fetchApi("/submissions", { method: "POST", body: JSON.stringify(values) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["submissions"] }),
  });
}

// ============ JURY ASSIGNMENTS ============
export function useJuryAssignments(hackathonId?: string) {
  return useQuery({
    queryKey: ["jury-assignments", hackathonId],
    queryFn: () => fetchApi(`/jury-assignments${hackathonId ? `?hackathon_id=${hackathonId}` : ''}`),
  });
}
export function useCreateJuryAssignment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: any) => fetchApi("/jury-assignments", { method: "POST", body: JSON.stringify(values) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["jury-assignments"] }),
  });
}
export function useDeleteJuryAssignment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => fetchApi(`/jury-assignments/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["jury-assignments"] }),
  });
}

// Fallbacks for other generic hooks that might crash the UI
export function useEvaluationsForSubmission(subId: string) {
  return useQuery({ queryKey: ["evaluations", subId], queryFn: () => [] });
}
export function useJuryPendingSubmissions() {
  return useQuery({ queryKey: ["jury-pending"], queryFn: () => [] });
}
export function useCreateEvaluation() {
  return useMutation({ mutationFn: async () => {} });
}
export function useNotifications() {
  return useQuery({ queryKey: ["notifications"], queryFn: () => [] });
}
export function useMarkNotificationRead() {
  return useMutation({ mutationFn: async () => {} });
}
export function usePhaseTasks() {
  return useQuery({ queryKey: ["phase-tasks"], queryFn: () => [] });
}
export function useCreatePhaseTask() {
  return useMutation({ mutationFn: async () => {} });
}
export function useDeletePhaseTask() {
  return useMutation({ mutationFn: async () => {} });
}
export function useApprovedJuryUsers() {
  return useQuery({ queryKey: ["approved-jury-users"], queryFn: () => [] });
}
export function useTaskSubmissions() {
  return useQuery({ queryKey: ["task-submissions"], queryFn: () => [] });
}
export function useTaskSubmissionsForTeam() {
  return useQuery({ queryKey: ["task-submissions-team"], queryFn: () => [] });
}
export function useUpsertTaskSubmission() {
  return useMutation({ mutationFn: async () => {} });
}
export function useLeaderboard() {
  return useQuery({ queryKey: ["leaderboard"], queryFn: () => [] });
}
