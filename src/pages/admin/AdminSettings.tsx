import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useHackathons, useUpdateHackathon } from "@/hooks/useData";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AdminSettings() {
  const { data: hackathons } = useHackathons();
  const updateHackathon = useUpdateHackathon();
  const [selectedId, setSelectedId] = useState<string>("");
  const hackathon = hackathons?.find((h) => h.id === (selectedId || hackathons?.[0]?.id));

  const [winnerCount, setWinnerCount] = useState(3);
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [leaderboardPublished, setLeaderboardPublished] = useState(false);
  const [marksVisible, setMarksVisible] = useState(false);
  const [resultsLocked, setResultsLocked] = useState(false);
  const [feedbackVisible, setFeedbackVisible] = useState(true);
  const [phaseScoresVisible, setPhaseScoresVisible] = useState(false);

  useEffect(() => {
    if (hackathon) {
      setWinnerCount(hackathon.winner_count);
      setTimerEnabled(hackathon.timer_enabled);
      setLeaderboardPublished(hackathon.leaderboard_published);
      setMarksVisible((hackathon as any).marks_visible ?? false);
      setResultsLocked(hackathon.results_locked ?? false);
      setFeedbackVisible((hackathon as any).feedback_visible ?? true);
      setPhaseScoresVisible((hackathon as any).phase_scores_visible ?? false);
    }
  }, [hackathon]);

  const handleSave = async () => {
    if (!hackathon) return;
    try {
      await updateHackathon.mutateAsync({
        id: hackathon.id,
        winner_count: winnerCount,
        timer_enabled: timerEnabled,
        leaderboard_published: leaderboardPublished,
        marks_visible: marksVisible,
        results_locked: resultsLocked,
        feedback_visible: feedbackVisible,
        phase_scores_visible: phaseScoresVisible,
      });
      toast.success("Settings saved! ✅");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-muted-foreground text-sm">Configure hackathon settings.</p>
        </motion.div>

        {hackathons && hackathons.length > 1 && (
          <Select value={selectedId || hackathons[0]?.id} onValueChange={setSelectedId}>
            <SelectTrigger className="w-64 bg-background/50 border-border/50 rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="glass-card">
              {hackathons.map((h) => (
                <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {!hackathon ? (
          <Card className="glass-card p-8 text-center">
            <p className="text-muted-foreground">Create a hackathon first to configure settings.</p>
          </Card>
        ) : (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-lg">{hackathon.name} Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Number of Winners</Label>
                  <Input type="number" value={winnerCount} onChange={(e) => setWinnerCount(Number(e.target.value))} min={1} max={20} className="bg-background/50 border-border/50 w-32" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Enable Global Timer</Label>
                    <p className="text-xs text-muted-foreground">Show master countdown</p>
                  </div>
                  <Switch checked={timerEnabled} onCheckedChange={setTimerEnabled} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Public Leaderboard</Label>
                    <p className="text-xs text-muted-foreground">Allow students to see rankings</p>
                  </div>
                  <Switch checked={leaderboardPublished} onCheckedChange={setLeaderboardPublished} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Show Marks to Students</Label>
                    <p className="text-xs text-muted-foreground">Let participants see their scores</p>
                  </div>
                  <Switch checked={marksVisible} onCheckedChange={setMarksVisible} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Lock Results</Label>
                    <p className="text-xs text-muted-foreground">Prevent jury from submitting new evaluations</p>
                  </div>
                  <Switch checked={resultsLocked} onCheckedChange={setResultsLocked} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Show Feedback to Students</Label>
                    <p className="text-xs text-muted-foreground">Let students see jury feedback on submissions</p>
                  </div>
                  <Switch checked={feedbackVisible} onCheckedChange={setFeedbackVisible} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Show Phase-wise Scores</Label>
                    <p className="text-xs text-muted-foreground">Display per-phase score breakdown on leaderboard</p>
                  </div>
                  <Switch checked={phaseScoresVisible} onCheckedChange={setPhaseScoresVisible} />
                </div>
                <Button onClick={handleSave} disabled={updateHackathon.isPending} className="bg-gradient-to-r from-primary to-neon-blue hover:opacity-90 text-primary-foreground rounded-xl">
                  {updateHackathon.isPending ? "Saving..." : "Save Settings"}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
}
