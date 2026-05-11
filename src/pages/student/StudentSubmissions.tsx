import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Lock, RotateCcw, CheckCircle, Circle, AlertCircle, Upload, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useMyTeam, useCreateSubmission, usePhases, useSubmissions, usePhaseTasks, useHackathons, useTaskSubmissions, useUpsertTaskSubmission } from "@/hooks/useData";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CountdownTimer } from "@/components/CountdownTimer";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useQueryClient, useQuery } from "@tanstack/react-query";

function TaskFileUpload({ task, teamId, existingSubmission }: { task: any; teamId: string; existingSubmission?: any }) {
  const [uploading, setUploading] = useState(false);
  const upsertTask = useUpsertTaskSubmission();
  const qc = useQueryClient();

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const path = `${teamId}/tasks/${task.id}/${file.name}`;
      const { error: uploadError } = await supabase.storage.from("submissions").upload(path, file, { upsert: true });
      if (uploadError) throw uploadError;
      await upsertTask.mutateAsync({ task_id: task.id, team_id: teamId, file_url: path });
      qc.invalidateQueries({ queryKey: ["task-submissions"] });
      toast.success(`Uploaded: ${task.title}`);
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-3 rounded-xl bg-background/30 border border-border/30 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {existingSubmission ? (
            <CheckCircle className="h-4 w-4 text-primary shrink-0" />
          ) : (
            <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
          )}
          <div>
            <p className="text-sm font-medium">{task.title}{task.is_required && <span className="text-destructive ml-1">*</span>}</p>
            {task.description && <p className="text-xs text-muted-foreground">{task.description}</p>}
          </div>
        </div>
        {existingSubmission && (
          <Badge variant="outline" className="status-completed text-[10px]">Uploaded</Badge>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Input
          type="file"
          accept=".ppt,.pptx,.pdf,.doc,.docx,.zip,.png,.jpg,.jpeg"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleUpload(file);
          }}
          disabled={uploading}
          className="bg-background/50 border-border/50 text-xs"
        />
        {uploading && <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin shrink-0" />}
      </div>
    </div>
  );
}

function RejectedFeedback({ submissionId }: { submissionId: string }) {
  const { data: evaluations } = useQuery({
    queryKey: ["evaluations-feedback", submissionId],
    queryFn: async () => {
      const { data } = await supabase
        .from("evaluations")
        .select("feedback, jury_user_id")
        .eq("submission_id", submissionId);
      return data || [];
    },
  });

  const feedbackItems = evaluations?.filter((e) => e.feedback);
  if (!feedbackItems || feedbackItems.length === 0) return null;

  return (
    <div className="ml-2 pl-2 border-l-2 border-destructive/30 space-y-1">
      {feedbackItems.map((e, i) => (
        <div key={i} className="flex items-start gap-1.5">
          <MessageSquare className="h-3 w-3 text-destructive mt-0.5 shrink-0" />
          <p className="text-[11px] text-destructive/80">{e.feedback}</p>
        </div>
      ))}
    </div>
  );
}

export default function StudentSubmissions() {
  const [selectedHackathonId, setSelectedHackathonId] = useState<string | undefined>();
  const { data: myTeam } = useMyTeam(selectedHackathonId);
  const teamData = myTeam?.teams;
  const allTeams = myTeam?.allTeams || [];
  const { data: phases } = usePhases(teamData?.hackathon_id);
  const { data: submissions } = useSubmissions(teamData?.id);
  const { data: hackathons } = useHackathons();
  const createSubmission = useCreateSubmission();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const resubmitId = searchParams.get("resubmit");
  const resubmitPhase = searchParams.get("phase");

  const studentHackathonIds = [...new Set(allTeams.map((m: any) => m.teams?.hackathon_id).filter(Boolean))];
  const hasMultipleHackathons = studentHackathonIds.length > 1;
  const currentHackathon = hackathons?.find((h) => h.id === teamData?.hackathon_id);
  const feedbackVisible = (currentHackathon as any)?.feedback_visible ?? true;

  useEffect(() => {
    if (!selectedHackathonId && studentHackathonIds.length > 0) {
      setSelectedHackathonId(studentHackathonIds[0]);
    }
  }, [allTeams]);

  const [selectedPhase, setSelectedPhase] = useState("");
  const [problemStatement, setProblemStatement] = useState("");
  const [ideaDescription, setIdeaDescription] = useState("");
  const [techStack, setTechStack] = useState("");
  const [githubLink, setGithubLink] = useState("");
  const [demoVideoLink, setDemoVideoLink] = useState("");
  const [pptFile, setPptFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isResubmit, setIsResubmit] = useState(false);

  const { data: phaseTasks } = usePhaseTasks(selectedPhase || undefined);
  const { data: taskSubmissions } = useTaskSubmissions(teamData?.id, selectedPhase || undefined);

  // Pre-fill from rejected submission
  useEffect(() => {
    if (resubmitId && submissions) {
      const rejectedSub = submissions.find((s) => s.id === resubmitId && s.status === "rejected");
      if (rejectedSub) {
        setSelectedPhase(rejectedSub.phase_id);
        setProblemStatement(rejectedSub.problem_statement || "");
        setIdeaDescription(rejectedSub.idea_description || "");
        setTechStack(rejectedSub.tech_stack || "");
        setGithubLink(rejectedSub.github_link || "");
        setDemoVideoLink(rejectedSub.demo_video_link || "");
        setIsResubmit(true);
      }
    } else if (resubmitPhase && !resubmitId) {
      setSelectedPhase(resubmitPhase);
    }
  }, [resubmitId, resubmitPhase, submissions]);

  const currentPhase = phases?.find((p) => p.id === selectedPhase);
  const isPhaseExpired = currentPhase?.end_date ? new Date(currentPhase.end_date).getTime() < Date.now() : false;
  const isPhaseActive = currentPhase?.is_active ?? false;

  const existingSubmission = submissions?.find(
    (s) => s.phase_id === selectedPhase && s.status !== "rejected"
  );

  const hasTasks = phaseTasks && phaseTasks.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamData?.id || !selectedPhase) {
      toast.error("Please select a phase and ensure you're in a team.");
      return;
    }
    if (isPhaseExpired) {
      toast.error("This phase deadline has passed. Submissions are locked.");
      return;
    }
    if (!isPhaseActive && !isResubmit) {
      toast.error("This phase is not active.");
      return;
    }
    if (existingSubmission && !isResubmit) {
      toast.error("You've already submitted for this phase.");
      return;
    }

    // Check required tasks uploaded
    if (hasTasks) {
      const requiredTasks = phaseTasks.filter((t) => t.is_required);
      const uploadedTaskIds = new Set((taskSubmissions || []).map((ts: any) => ts.task_id));
      const missing = requiredTasks.filter((t) => !uploadedTaskIds.has(t.id));
      if (missing.length > 0) {
        toast.error(`Please upload required tasks: ${missing.map((t) => t.title).join(", ")}`);
        return;
      }
    }

    setSubmitting(true);
    try {
      let pptUrl: string | undefined;
      if (pptFile) {
        const path = `${teamData.id}/${selectedPhase}/${pptFile.name}`;
        const { error: uploadError } = await supabase.storage.from("submissions").upload(path, pptFile, { upsert: true });
        if (uploadError) throw uploadError;
        pptUrl = path;
      }

      if (isResubmit && resubmitId) {
        const { error } = await supabase
          .from("submissions")
          .update({
            problem_statement: problemStatement,
            idea_description: ideaDescription,
            tech_stack: techStack,
            github_link: githubLink,
            demo_video_link: demoVideoLink,
            ppt_file_url: pptUrl || undefined,
            status: "submitted",
            submitted_at: new Date().toISOString(),
          })
          .eq("id", resubmitId);
        if (error) throw error;
        toast.success("Resubmission successful! 🎉");
        qc.invalidateQueries({ queryKey: ["submissions"] });
      } else {
        await createSubmission.mutateAsync({
          team_id: teamData.id,
          phase_id: selectedPhase,
          problem_statement: problemStatement,
          idea_description: ideaDescription,
          tech_stack: techStack,
          github_link: githubLink,
          demo_video_link: demoVideoLink,
          ppt_file_url: pptUrl,
        });
        toast.success("Submission created successfully! 🎉");
      }

      setProblemStatement("");
      setIdeaDescription("");
      setTechStack("");
      setGithubLink("");
      setDemoVideoLink("");
      setPptFile(null);
      setSelectedPhase("");
      setIsResubmit(false);
      navigate("/student/submissions", { replace: true });
    } catch (err: any) {
      toast.error(err.message || "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  if (!teamData) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Card className="glass-card p-8 text-center">
            <p className="text-muted-foreground">You need to be in a team to make submissions.</p>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold">Submission Form</h1>
          <p className="text-muted-foreground text-sm">Submit your project for a phase.</p>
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

        {/* Phase Progress Overview */}
        {phases && phases.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Phase Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {phases.map((p) => {
                    const sub = submissions?.find((s) => s.phase_id === p.id);
                    const status = !sub ? "not_started" : sub.status;
                    const statusConfig: Record<string, { icon: any; className: string; label: string }> = {
                      not_started: { icon: Circle, className: "text-muted-foreground border-border/50", label: "Not Started" },
                      draft: { icon: Circle, className: "text-muted-foreground border-border/50", label: "Draft" },
                      submitted: { icon: CheckCircle, className: "status-completed", label: "Submitted" },
                      rejected: { icon: AlertCircle, className: "bg-destructive/20 text-destructive border-destructive/30", label: "Rejected" },
                    };
                    const config = statusConfig[status] || statusConfig.not_started;
                    const Icon = config.icon;
                    return (
                      <div key={p.id} className="space-y-1">
                        <Badge variant="outline" className={`gap-1.5 ${config.className}`}>
                          <Icon className="h-3 w-3" />
                          {p.name}: {config.label}
                        </Badge>
                        {status === "rejected" && sub && feedbackVisible && (
                          <RejectedFeedback submissionId={sub.id} />
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {isResubmit && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-2 p-3 rounded-xl bg-primary/10 border border-primary/30">
              <RotateCcw className="h-4 w-4 text-primary" />
              <p className="text-sm font-medium">Resubmitting — Update your work based on jury feedback and submit again.</p>
            </div>
          </motion.div>
        )}

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>{isResubmit ? "Resubmit" : "New Submission"} — {teamData.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Phase</Label>
                  <Select value={selectedPhase} onValueChange={setSelectedPhase} disabled={isResubmit}>
                    <SelectTrigger className="bg-background/50 border-border/50 rounded-xl">
                      <SelectValue placeholder="Select phase" />
                    </SelectTrigger>
                    <SelectContent className="glass-card">
                      {(phases || [])
                        .filter((p) => p.is_active || (isResubmit && p.id === selectedPhase))
                        .map((p) => (
                          <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Phase timer */}
                {currentPhase?.end_date && currentPhase.timer_enabled && (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-background/30 border border-border/30">
                    <span className="text-xs text-muted-foreground">Phase Deadline</span>
                    <CountdownTimer targetDate={currentPhase.end_date} compact />
                  </div>
                )}

                {isPhaseExpired && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/30">
                    <Lock className="h-4 w-4 text-destructive" />
                    <p className="text-xs text-destructive font-medium">This phase deadline has passed. Submissions are locked.</p>
                  </div>
                )}

                {existingSubmission && !isResubmit && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-primary/10 border border-primary/30">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    <p className="text-xs text-primary font-medium">You've already submitted for this phase (Status: {existingSubmission.status}).</p>
                  </div>
                )}

                {/* Per-Task File Uploads */}
                {hasTasks && selectedPhase && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Upload className="h-4 w-4 text-primary" />
                      <Label className="text-sm font-semibold">Task Deliverables</Label>
                    </div>
                    {phaseTasks.map((task) => {
                      const existing = (taskSubmissions || []).find((ts: any) => ts.task_id === task.id);
                      return (
                        <TaskFileUpload
                          key={task.id}
                          task={task}
                          teamId={teamData.id}
                          existingSubmission={existing}
                        />
                      );
                    })}
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Problem Statement</Label>
                  <Textarea value={problemStatement} onChange={(e) => setProblemStatement(e.target.value)} placeholder="Describe the problem..." className="bg-background/50 border-border/50 min-h-[100px]" disabled={isPhaseExpired} />
                </div>
                <div className="space-y-2">
                  <Label>Idea Description</Label>
                  <Textarea value={ideaDescription} onChange={(e) => setIdeaDescription(e.target.value)} placeholder="Your solution approach..." className="bg-background/50 border-border/50 min-h-[100px]" disabled={isPhaseExpired} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Tech Stack</Label>
                    <Input value={techStack} onChange={(e) => setTechStack(e.target.value)} placeholder="React, Python..." className="bg-background/50 border-border/50" disabled={isPhaseExpired} />
                  </div>
                  <div className="space-y-2">
                    <Label>GitHub Link</Label>
                    <Input value={githubLink} onChange={(e) => setGithubLink(e.target.value)} placeholder="https://github.com/..." className="bg-background/50 border-border/50" disabled={isPhaseExpired} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Demo Video Link</Label>
                  <Input value={demoVideoLink} onChange={(e) => setDemoVideoLink(e.target.value)} placeholder="https://youtube.com/..." className="bg-background/50 border-border/50" disabled={isPhaseExpired} />
                </div>
                <div className="space-y-2">
                  <Label>PPT Upload (optional)</Label>
                  <Input type="file" accept=".ppt,.pptx,.pdf" onChange={(e) => setPptFile(e.target.files?.[0] || null)} className="bg-background/50 border-border/50" disabled={isPhaseExpired} />
                </div>
                <Button
                  type="submit"
                  disabled={submitting || isPhaseExpired || (!!existingSubmission && !isResubmit)}
                  className="w-full bg-gradient-to-r from-primary to-neon-blue hover:opacity-90 text-primary-foreground rounded-xl"
                >
                  {submitting ? "Submitting..." : isPhaseExpired ? "Phase Expired" : (existingSubmission && !isResubmit) ? "Already Submitted" : isResubmit ? "Resubmit Project" : "Submit Project"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
