import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Lock, XCircle, Download, FileText, Users } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { useState } from "react";
import { useJuryPendingSubmissions, useCreateEvaluation, useHackathons, useTaskSubmissionsForTeam } from "@/hooks/useData";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

function FileDownloadLink({ url, label }: { url: string; label: string }) {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    if (url.startsWith("http")) {
      window.open(url, "_blank");
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.storage.from("submissions").createSignedUrl(url, 3600);
      if (error) throw error;
      window.open(data.signedUrl, "_blank");
    } catch (err: any) {
      toast.error("Failed to generate download link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button onClick={handleDownload} disabled={loading} className="text-sm text-primary hover:underline flex items-center gap-1">
      <Download className="h-3 w-3" />
      {loading ? "Loading..." : label}
    </button>
  );
}

function TaskSubmissionsSection({ teamId, phaseId }: { teamId: string; phaseId: string }) {
  const { data: taskSubs, isLoading } = useTaskSubmissionsForTeam(teamId);

  // Filter task submissions to current phase
  const phaseTaskSubs = (taskSubs || []).filter((ts: any) => ts.phase_tasks?.phase_id === phaseId);

  if (isLoading) return <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />;
  if (phaseTaskSubs.length === 0) return null;

  return (
    <div className="space-y-2">
      <Label className="text-muted-foreground text-xs flex items-center gap-1">
        <FileText className="h-3 w-3" /> Task Deliverables
      </Label>
      <div className="space-y-1.5">
        {phaseTaskSubs.map((ts: any) => (
          <div key={ts.id} className="flex items-center justify-between p-2 rounded-lg bg-background/20 border border-border/20">
            <span className="text-sm font-medium">{ts.phase_tasks?.title || "Task"}</span>
            {ts.file_url && <FileDownloadLink url={ts.file_url} label="Download" />}
          </div>
        ))}
      </div>
    </div>
  );
}

function TeamMembersSection({ teamId }: { teamId: string }) {
  const { data: members, isLoading } = useQuery({
    queryKey: ["team-members-jury", teamId],
    enabled: !!teamId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("team_members")
        .select("user_id, is_leader")
        .eq("team_id", teamId);
      if (error) throw error;
      if (!data || data.length === 0) return [];
      const userIds = data.map((m: any) => m.user_id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name")
        .in("user_id", userIds);
      const profileMap = new Map((profiles || []).map((p: any) => [p.user_id, p.full_name]));
      return data.map((m: any) => ({
        name: profileMap.get(m.user_id) || "Unknown",
        is_leader: m.is_leader,
      }));
    },
  });

  if (isLoading || !members || members.length === 0) return null;

  return (
    <div className="space-y-1.5">
      <Label className="text-muted-foreground text-xs flex items-center gap-1">
        <Users className="h-3 w-3" /> Team Members
      </Label>
      <div className="flex flex-wrap gap-1.5">
        {members.map((m: any, i: number) => (
          <Badge key={i} variant="outline" className="text-xs">
            {m.name}{m.is_leader ? " (Lead)" : ""}
          </Badge>
        ))}
      </div>
    </div>
  );
}

const criteriaConfig = [
  { key: "innovation_score", name: "Innovation", max: 25 },
  { key: "technical_score", name: "Technical Depth", max: 25 },
  { key: "feasibility_score", name: "Feasibility", max: 25 },
  { key: "presentation_score", name: "Presentation", max: 25 },
];

export default function JuryEvaluations() {
  const { data: pending, isLoading } = useJuryPendingSubmissions();
  const { data: hackathons } = useHackathons();
  const createEval = useCreateEvaluation();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [scores, setScores] = useState({
    innovation_score: 15,
    technical_score: 15,
    feasibility_score: 15,
    presentation_score: 15,
  });
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectComment, setRejectComment] = useState("");
  const [rejecting, setRejecting] = useState(false);

  const currentSub = pending?.[selectedIdx];
  const total = Object.values(scores).reduce((a, b) => a + b, 0);

  const isLocked = hackathons?.some((h) => h.results_locked && h.is_active) ?? false;

  const handleSave = async () => {
    if (!currentSub) return;
    if (isLocked) {
      toast.error("Results are locked. Evaluations are not allowed at this time.");
      return;
    }
    setSaving(true);
    try {
      await createEval.mutateAsync({
        submission_id: currentSub.id,
        phase_id: currentSub.phase_id,
        ...scores,
        feedback,
      });
      toast.success("Evaluation saved! ✅");
      setFeedback("");
      setScores({ innovation_score: 15, technical_score: 15, feasibility_score: 15, presentation_score: 15 });
      if (selectedIdx > 0) setSelectedIdx(selectedIdx - 1);
    } catch (err: any) {
      toast.error(err.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleReject = async () => {
    if (!currentSub) return;
    if (!rejectComment.trim()) {
      toast.error("Please provide suggestions or reasons for rejection.");
      return;
    }
    setRejecting(true);
    try {
      const { error } = await supabase
        .from("submissions")
        .update({ status: "rejected" })
        .eq("id", currentSub.id);
      if (error) throw error;

      await createEval.mutateAsync({
        submission_id: currentSub.id,
        phase_id: currentSub.phase_id,
        innovation_score: 0,
        technical_score: 0,
        feasibility_score: 0,
        presentation_score: 0,
        feedback: `[REJECTED] ${rejectComment}`,
      });

      toast.success("Submission rejected with feedback.");
      setRejectOpen(false);
      setRejectComment("");
      if (selectedIdx > 0) setSelectedIdx(selectedIdx - 1);
    } catch (err: any) {
      toast.error(err.message || "Failed to reject");
    } finally {
      setRejecting(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  if (!pending || pending.length === 0) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Evaluation Panel</h1>
          <Card className="glass-card p-8 text-center">
            <p className="text-muted-foreground">No pending evaluations. All caught up! 🎉</p>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold">Evaluation Panel</h1>
          <p className="text-muted-foreground text-sm">{pending.length} submissions remaining</p>
        </motion.div>

        {isLocked && (
          <Card className="glass-card border-destructive/30">
            <CardContent className="p-4 flex items-center gap-3">
              <Lock className="h-5 w-5 text-destructive" />
              <div>
                <p className="text-sm font-medium text-destructive">Results Locked</p>
                <p className="text-xs text-muted-foreground">Evaluations are currently disabled by the admin.</p>
              </div>
            </CardContent>
          </Card>
        )}

        {pending.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {pending.map((sub, i) => (
              <Button
                key={sub.id}
                variant={i === selectedIdx ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedIdx(i)}
                className="rounded-xl shrink-0"
              >
                {(sub as any).teams?.name || `Team ${i + 1}`}
              </Button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Team Details */}
          <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} key={currentSub?.id}>
            <Card className="glass-card h-full">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{(currentSub as any)?.teams?.name || "Team"}</CardTitle>
                  <Badge variant="outline" className="status-pending">Pending</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-muted-foreground text-xs">Domain</Label>
                  <p className="text-sm font-medium">{(currentSub as any)?.teams?.domains?.name || "—"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Phase</Label>
                  <p className="text-sm font-medium">{(currentSub as any)?.phases?.name || "—"}</p>
                </div>

                {/* Team Members */}
                {currentSub && <TeamMembersSection teamId={currentSub.team_id} />}

                {/* Task Deliverables */}
                {currentSub && (
                  <TaskSubmissionsSection teamId={currentSub.team_id} phaseId={currentSub.phase_id} />
                )}

                {currentSub?.problem_statement && (
                  <div>
                    <Label className="text-muted-foreground text-xs">Problem Statement</Label>
                    <p className="text-sm">{currentSub.problem_statement}</p>
                  </div>
                )}
                {currentSub?.idea_description && (
                  <div>
                    <Label className="text-muted-foreground text-xs">Idea Description</Label>
                    <p className="text-sm">{currentSub.idea_description}</p>
                  </div>
                )}
                {currentSub?.tech_stack && (
                  <div>
                    <Label className="text-muted-foreground text-xs">Tech Stack</Label>
                    <p className="text-sm">{currentSub.tech_stack}</p>
                  </div>
                )}
                {currentSub?.github_link && (
                  <div>
                    <Label className="text-muted-foreground text-xs">GitHub</Label>
                    <a href={currentSub.github_link} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                      {currentSub.github_link}
                    </a>
                  </div>
                )}
                {currentSub?.demo_video_link && (
                  <div>
                    <Label className="text-muted-foreground text-xs">Demo Video</Label>
                    <a href={currentSub.demo_video_link} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                      {currentSub.demo_video_link}
                    </a>
                  </div>
                )}
                {currentSub?.ppt_file_url && (
                  <div>
                    <Label className="text-muted-foreground text-xs">PPT / Presentation</Label>
                    <FileDownloadLink url={currentSub.ppt_file_url} label="Download PPT" />
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Evaluation Form */}
          <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}>
            <Card className={`glass-card ${isLocked ? "opacity-50 pointer-events-none" : ""}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Scoring</CardTitle>
                  <div className="text-right">
                    <span className="text-2xl font-bold gradient-text">{total}</span>
                    <span className="text-muted-foreground text-sm">/100</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {criteriaConfig.map((c) => (
                  <div key={c.key} className="space-y-2">
                    <div className="flex justify-between">
                      <Label>{c.name}</Label>
                      <span className="text-sm font-medium text-primary">
                        {scores[c.key as keyof typeof scores]}/{c.max}
                      </span>
                    </div>
                    <Slider
                      value={[scores[c.key as keyof typeof scores]]}
                      max={c.max}
                      step={1}
                      onValueChange={([val]) => setScores((s) => ({ ...s, [c.key]: val }))}
                      className="[&_[role=slider]]:bg-primary"
                    />
                  </div>
                ))}
                <div className="space-y-2">
                  <Label>Feedback</Label>
                  <Textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Write your feedback..." className="bg-background/50 border-border/50 min-h-[80px]" />
                </div>
                <div className="flex gap-3">
                  <Button onClick={handleSave} disabled={saving || isLocked} className="flex-1 bg-gradient-to-r from-primary to-neon-blue hover:opacity-90 text-primary-foreground rounded-xl">
                    {saving ? "Saving..." : isLocked ? "Results Locked" : "Save Evaluation"}
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => setRejectOpen(true)}
                    disabled={isLocked}
                    className="rounded-xl"
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
      {/* Reject Dialog */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="glass-card">
          <DialogHeader>
            <DialogTitle>Reject Submission</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Please provide suggestions or reasons for rejection so the team can improve.
            </p>
            <Textarea
              value={rejectComment}
              onChange={(e) => setRejectComment(e.target.value)}
              placeholder="Explain what needs to change or why this is being rejected..."
              className="bg-background/50 border-border/50 min-h-[120px]"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectOpen(false)} className="rounded-xl">Cancel</Button>
            <Button variant="destructive" onClick={handleReject} disabled={rejecting || !rejectComment.trim()} className="rounded-xl">
              {rejecting ? "Rejecting..." : "Reject with Feedback"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
