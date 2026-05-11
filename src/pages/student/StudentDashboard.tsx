import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Users, Trophy, FileText, Clock, AlertTriangle, ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";
import { useMyTeam, useSubmissions, useLeaderboard, usePhases, useHackathons } from "@/hooks/useData";
import { CountdownTimer } from "@/components/CountdownTimer";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const fadeIn = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4 },
};

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [selectedHackathonId, setSelectedHackathonId] = useState<string | undefined>();
  const { data: myTeam, isLoading: teamLoading } = useMyTeam(selectedHackathonId);
  const allTeams = myTeam?.allTeams || [];
  const teamData = myTeam?.teams;
  const { data: submissions } = useSubmissions(teamData?.id);
  const { data: leaderboard } = useLeaderboard(teamData?.hackathon_id);
  const { data: hackathons } = useHackathons();
  const { data: phases } = usePhases(teamData?.hackathon_id);

  // Get unique hackathons the student is part of
  const studentHackathonIds = [...new Set(allTeams.map((m: any) => m.teams?.hackathon_id).filter(Boolean))];
  const hasMultipleHackathons = studentHackathonIds.length > 1;

  // Auto-select first hackathon
  useEffect(() => {
    if (!selectedHackathonId && studentHackathonIds.length > 0) {
      setSelectedHackathonId(studentHackathonIds[0]);
    }
  }, [allTeams]);

  const rejectedSubmissionIds = submissions?.filter((s) => s.status === "rejected").map((s) => s.id) || [];

  const { data: rejectionFeedback } = useQuery({
    queryKey: ["rejection-feedback", rejectedSubmissionIds],
    enabled: rejectedSubmissionIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("evaluations")
        .select("submission_id, feedback")
        .in("submission_id", rejectedSubmissionIds);
      if (error) throw error;
      return data;
    },
  });

  const getFeedbackForSubmission = (subId: string) => {
    return rejectionFeedback
      ?.filter((f) => f.submission_id === subId && f.feedback)
      .map((f) => f.feedback!.replace(/^\[REJECTED\]\s*/i, "")) || [];
  };

  const [expandedSub, setExpandedSub] = useState<string | null>(null);

  const teamName = teamData?.name || "No Team";
  const domainName = (teamData as any)?.domains?.name || "Unassigned";
  const submissionCount = submissions?.length || 0;
  const rank = leaderboard?.findIndex((t) => t.id === teamData?.id) ?? -1;
  const rankDisplay = rank >= 0 ? `#${rank + 1}` : "—";
  const totalTeams = leaderboard?.length || 0;

  const hackathon = hackathons?.find((h) => h.id === teamData?.hackathon_id);
  const activePhase = phases?.find((p) => p.is_active);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <motion.div {...fadeIn}>
          <h1 className="text-2xl font-bold">Student Dashboard</h1>
          <p className="text-muted-foreground text-sm">Welcome back! Here's your hackathon overview.</p>
          {hasMultipleHackathons && (
            <div className="mt-2 w-64">
              <Select value={selectedHackathonId || ""} onValueChange={setSelectedHackathonId}>
                <SelectTrigger className="bg-background/50 border-border/50 rounded-xl">
                  <SelectValue placeholder="Select hackathon" />
                </SelectTrigger>
                <SelectContent className="glass-card">
                  {studentHackathonIds.map((hId) => {
                    const h = hackathons?.find((hack) => hack.id === hId);
                    return <SelectItem key={hId} value={hId}>{h?.name || hId}</SelectItem>;
                  })}
                </SelectContent>
              </Select>
            </div>
          )}
        </motion.div>

        {/* Countdown Timers */}
        {hackathon?.end_date && hackathon.timer_enabled && (
          <motion.div {...fadeIn} transition={{ delay: 0.05 }}>
            <Card className="glass-card">
              <CardContent className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold">{hackathon.name}</h3>
                  <p className="text-xs text-muted-foreground">Hackathon Countdown</p>
                </div>
                <CountdownTimer targetDate={hackathon.end_date} />
              </CardContent>
            </Card>
          </motion.div>
        )}

        {activePhase?.end_date && activePhase.timer_enabled && (
          <motion.div {...fadeIn} transition={{ delay: 0.1 }}>
            <Card className="glass-card border-primary/20">
              <CardContent className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold">{activePhase.name}</h3>
                  <p className="text-xs text-muted-foreground">Current Phase Deadline</p>
                </div>
                <CountdownTimer targetDate={activePhase.end_date} />
              </CardContent>
            </Card>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Team", value: teamName, icon: Users, subtitle: domainName },
            { title: "Current Phase", value: activePhase?.name || "—", icon: Clock, subtitle: activePhase ? `Max ${activePhase.max_marks} marks` : "No active phase" },
            { title: "Submissions", value: `${submissionCount}`, icon: FileText, subtitle: "Total submitted" },
            { title: "Rank", value: rankDisplay, icon: Trophy, subtitle: `Out of ${totalTeams} teams` },
          ].map((item, i) => (
            <motion.div key={item.title} {...fadeIn} transition={{ delay: 0.15 + i * 0.1 }}>
              <Card className="glass-card-hover">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{item.title}</CardTitle>
                  <item.icon className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{item.value}</div>
                  <p className="text-xs text-muted-foreground mt-1">{item.subtitle}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {!myTeam && !teamLoading && (
          <motion.div {...fadeIn} transition={{ delay: 0.3 }}>
            <Card className="glass-card border-warning/30">
              <CardContent className="p-6 text-center">
                <p className="text-warning font-medium">You're not part of a team yet.</p>
                <p className="text-sm text-muted-foreground mt-1">Ask your admin to assign you to a team to get started.</p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {submissions && submissions.length > 0 && (
          <motion.div {...fadeIn} transition={{ delay: 0.4 }}>
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-lg">Submissions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {submissions.map((sub) => {
                  const feedback = sub.status === "rejected" ? getFeedbackForSubmission(sub.id) : [];
                  const isExpanded = expandedSub === sub.id;
                  return (
                    <div key={sub.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{(sub as any).phases?.name || "Phase"}</span>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className={
                              sub.status === "submitted" ? "status-completed" :
                              sub.status === "rejected" ? "bg-destructive/10 text-destructive border-destructive/30" :
                              "status-pending"
                            }
                          >
                            {sub.status}
                          </Badge>
                          {sub.status === "rejected" && feedback.length > 0 && (
                            <button
                              onClick={() => setExpandedSub(isExpanded ? null : sub.id)}
                              className="text-muted-foreground hover:text-foreground transition-colors"
                            >
                              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </button>
                          )}
                        </div>
                      </div>
                      <Progress value={sub.status === "submitted" ? 100 : sub.status === "rejected" ? 0 : 30} className="h-2" />
                      {sub.status === "rejected" && (
                        <div className="mt-2 space-y-2">
                          {feedback.length > 0 && isExpanded && (
                            <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20 space-y-2">
                              <div className="flex items-center gap-2 text-destructive text-xs font-medium">
                                <AlertTriangle className="h-3 w-3" />
                                Jury Feedback
                              </div>
                              {feedback.map((fb, idx) => (
                                <p key={idx} className="text-sm text-muted-foreground">{fb}</p>
                              ))}
                            </div>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/student/submissions?resubmit=${sub.id}&phase=${sub.phase_id}`)}
                            className="gap-2 text-xs"
                          >
                            <RotateCcw className="h-3 w-3" /> Resubmit
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
}
