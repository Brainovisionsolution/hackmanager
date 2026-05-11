import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Zap, FolderKanban, Trophy } from "lucide-react";
import { motion } from "framer-motion";
import { useHackathons, useDomains, useTeams, useAllUsersWithRoles } from "@/hooks/useData";
import { CountdownTimer } from "@/components/CountdownTimer";

const fadeIn = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
};

export default function AdminDashboard() {
  const { data: hackathons } = useHackathons();
  const { data: domains } = useDomains();
  const { data: teams } = useTeams();
  const { data: users } = useAllUsersWithRoles();

  const pendingApprovals = (users || []).filter((u) => !u.approved && u.role === "jury");
  const activeHackathon = hackathons?.find((h) => h.is_active);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <motion.div {...fadeIn}>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground text-sm">Manage your hackathon platform.</p>
        </motion.div>

        {/* Active hackathon timer */}
        {activeHackathon?.end_date && activeHackathon.timer_enabled && (
          <motion.div {...fadeIn} transition={{ delay: 0.05 }}>
            <Card className="glass-card border-primary/20">
              <CardContent className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold gradient-text">{activeHackathon.name}</h3>
                  <p className="text-xs text-muted-foreground">Active Hackathon</p>
                </div>
                <CountdownTimer targetDate={activeHackathon.end_date} />
              </CardContent>
            </Card>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Hackathons", value: String(hackathons?.length || 0), icon: Zap, subtitle: `${(hackathons || []).filter((h) => h.is_active).length} active` },
            { title: "Total Teams", value: String(teams?.length || 0), icon: Users, subtitle: "Registered teams" },
            { title: "Domains", value: String(domains?.length || 0), icon: FolderKanban, subtitle: "Active domains" },
            { title: "Pending Approvals", value: String(pendingApprovals.length), icon: Trophy, subtitle: "Jury requests" },
          ].map((item, i) => (
            <motion.div key={item.title} {...fadeIn} transition={{ delay: 0.1 + i * 0.1 }}>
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

        {pendingApprovals.length > 0 && (
          <motion.div {...fadeIn} transition={{ delay: 0.4 }}>
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-lg">Pending Jury Approvals</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {pendingApprovals.map((u) => (
                    <div key={u.id} className="flex items-center justify-between p-3 rounded-xl bg-background/30 border border-border/30">
                      <div>
                        <p className="text-sm font-medium">{(u as any).profiles?.full_name || "Unknown"}</p>
                        <p className="text-xs text-muted-foreground">Jury role requested</p>
                      </div>
                      <span className="text-xs text-warning">Pending</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
}
