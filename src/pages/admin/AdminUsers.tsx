import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useAllUsersWithRoles, useApproveRole, useRejectRole } from "@/hooks/useData";
import { toast } from "sonner";

export default function AdminUsers() {
  const { data: users, isLoading } = useAllUsersWithRoles();
  const approveRole = useApproveRole();
  const rejectRole = useRejectRole();

  const handleApprove = async (id: string) => {
    try {
      await approveRole.mutateAsync(id);
      toast.success("User approved! ✅");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleReject = async (id: string) => {
    try {
      await rejectRole.mutateAsync(id);
      toast.success("User rejected");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold">User Management</h1>
          <p className="text-muted-foreground text-sm">View and manage all registered users.</p>
        </motion.div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-lg">All Users ({users?.length || 0})</CardTitle>
              </CardHeader>
              <CardContent>
                {!users || users.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No users registered yet.</p>
                ) : (
                  <div className="space-y-3">
                    {users.map((u) => (
                      <div key={u.id} className="flex items-center justify-between p-3 rounded-xl bg-background/30 border border-border/30">
                        <div>
                          <p className="text-sm font-medium">{(u as any).profiles?.full_name || "Unknown User"}</p>
                          <p className="text-xs text-muted-foreground">
                            {u.role} • {u.approved ? "Approved" : "Pending"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={
                            u.role === "admin" ? "border-primary/40 text-primary" :
                            u.role === "jury" ? "status-evaluated" : "status-completed"
                          }>
                            {u.role}
                          </Badge>
                          {!u.approved && (
                            <div className="flex gap-1">
                              <Button size="sm" variant="ghost" className="h-7 text-xs text-success hover:bg-success/10" onClick={() => handleApprove(u.id)}>
                                Approve
                              </Button>
                              <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive hover:bg-destructive/10" onClick={() => handleReject(u.id)}>
                                Reject
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
}
