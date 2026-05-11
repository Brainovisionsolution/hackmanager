import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClipboardCheck, Clock, FolderKanban } from "lucide-react";
import { motion } from "framer-motion";
import { useJuryPendingSubmissions } from "@/hooks/useData";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";

const fadeIn = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
};

export default function JuryDashboard() {
  const { user } = useAuth();
  const { data: pending, isLoading } = useJuryPendingSubmissions();

  const { data: assignments } = useQuery({
    queryKey: ["jury-assignments", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("jury_assignments")
        .select("*, domains(name)")
        .eq("user_id", user!.id);
      return data || [];
    },
  });

  const domainNames = (assignments || []).map((a) => (a as any).domains?.name).filter(Boolean).join(", ") || "None assigned";

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <motion.div {...fadeIn}>
          <h1 className="text-2xl font-bold">Jury Dashboard</h1>
          <p className="text-muted-foreground text-sm">Manage evaluations and review submissions.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: "Assigned Domains", value: String(assignments?.length || 0), icon: FolderKanban, subtitle: domainNames },
            { title: "Pending Evaluations", value: String(pending?.length || 0), icon: ClipboardCheck, subtitle: "Awaiting your review" },
            { title: "Status", value: "Active", icon: Clock, subtitle: "Ready to evaluate" },
          ].map((item, i) => (
            <motion.div key={item.title} {...fadeIn} transition={{ delay: i * 0.1 }}>
              <Card className="glass-card-hover">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{item.title}</CardTitle>
                  <item.icon className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{item.value}</div>
                  <p className="text-xs text-muted-foreground mt-1 truncate">{item.subtitle}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div {...fadeIn} transition={{ delay: 0.3 }}>
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg">Pending Submissions</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-sm text-muted-foreground">Loading...</p>
              ) : !pending || pending.length === 0 ? (
                <p className="text-sm text-muted-foreground">No pending evaluations. All caught up! 🎉</p>
              ) : (
                <div className="space-y-3">
                  {pending.map((sub) => (
                    <Link to={`/jury/evaluations?submission=${sub.id}`} key={sub.id}>
                      <div className="flex items-center justify-between p-3 rounded-xl bg-background/30 border border-border/30 hover:border-primary/30 transition-colors cursor-pointer">
                        <div>
                          <p className="font-medium text-sm">{(sub as any).teams?.name || "Team"}</p>
                          <p className="text-xs text-muted-foreground">
                            {(sub as any).teams?.domains?.name || "Domain"} • {(sub as any).phases?.name || "Phase"}
                          </p>
                        </div>
                        <Badge variant="outline" className="status-pending">Evaluate</Badge>
                      </div>
                    </Link>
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
