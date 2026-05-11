import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, Unlock, Download, FileText } from "lucide-react";
import { motion } from "framer-motion";
import { useLeaderboard, useHackathons, useUpdateHackathon } from "@/hooks/useData";
import { useState } from "react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { exportLeaderboardPDF } from "@/lib/exportPDF";

export default function AdminLeaderboard() {
  const { data: hackathons } = useHackathons();
  const [selectedHackathon, setSelectedHackathon] = useState<string>("");
  const hackathonId = selectedHackathon || hackathons?.[0]?.id;
  const { data: leaderboard, isLoading } = useLeaderboard(hackathonId);
  const updateHackathon = useUpdateHackathon();
  const currentHackathon = hackathons?.find((h) => h.id === hackathonId);

  const medals = ["🥇", "🥈", "🥉"];
  const winnerCount = currentHackathon?.winner_count || 3;

  const handleTogglePublish = async () => {
    if (!hackathonId) return;
    try {
      await updateHackathon.mutateAsync({ id: hackathonId, leaderboard_published: !currentHackathon?.leaderboard_published });
      toast.success(currentHackathon?.leaderboard_published ? "Leaderboard unpublished" : "Leaderboard published! 🎉");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleToggleLock = async () => {
    if (!hackathonId) return;
    try {
      await updateHackathon.mutateAsync({ id: hackathonId, results_locked: !currentHackathon?.results_locked });
      toast.success(currentHackathon?.results_locked ? "Results unlocked" : "Results locked 🔒");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const exportCSV = () => {
    if (!leaderboard) return;
    const header = "Rank,Team,Domain,Average Score,Evaluations\n";
    const rows = leaderboard.map((t, i) =>
      `${i + 1},"${t.name}","${(t as any).domains?.name || ""}",${t.avg_score},${t.eval_count}`
    ).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "leaderboard.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported!");
  };

  const exportPDF = () => {
    if (!leaderboard || !currentHackathon) return;
    exportLeaderboardPDF(leaderboard as any, currentHackathon.name, winnerCount);
    toast.success("PDF exported!");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold">Leaderboard Control</h1>
            <p className="text-muted-foreground text-sm">Manage and publish rankings.</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {hackathons && hackathons.length > 1 && (
              <Select value={hackathonId} onValueChange={setSelectedHackathon}>
                <SelectTrigger className="w-48 bg-background/50 border-border/50 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="glass-card">
                  {hackathons.map((h) => (
                    <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Button variant="outline" className="rounded-xl gap-2 border-border/50" onClick={exportCSV}>
              <Download className="h-4 w-4" /> CSV
            </Button>
            <Button variant="outline" className="rounded-xl gap-2 border-border/50" onClick={exportPDF}>
              <FileText className="h-4 w-4" /> PDF
            </Button>
            <Button variant="outline" className="rounded-xl gap-2 border-warning/50 text-warning hover:bg-warning/10" onClick={handleToggleLock}>
              <Lock className="h-4 w-4" /> {currentHackathon?.results_locked ? "Unlock" : "Lock"}
            </Button>
            <Button className="bg-gradient-to-r from-primary to-neon-blue hover:opacity-90 text-primary-foreground rounded-xl gap-2" onClick={handleTogglePublish}>
              <Unlock className="h-4 w-4" /> {currentHackathon?.leaderboard_published ? "Unpublish" : "Publish"}
            </Button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg">Rankings</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : !leaderboard || leaderboard.length === 0 ? (
                <p className="text-sm text-muted-foreground">No teams to rank yet.</p>
              ) : (
                <div className="space-y-3">
                  {leaderboard.map((team, i) => (
                    <motion.div
                      key={team.id}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.15 + i * 0.05 }}
                      className={`flex items-center justify-between p-4 rounded-xl border ${
                        i < winnerCount ? "bg-primary/5 border-primary/20 neon-glow" : "bg-background/30 border-border/30"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <span className="text-2xl w-10 text-center">
                          {i < 3 ? medals[i] : `#${i + 1}`}
                        </span>
                        <div>
                          <p className="font-semibold">{team.name}</p>
                          <p className="text-xs text-muted-foreground">{(team as any).domains?.name || "No domain"}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold gradient-text">{team.avg_score}</p>
                        <p className="text-xs text-muted-foreground">{team.eval_count} eval{team.eval_count !== 1 ? "s" : ""}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
