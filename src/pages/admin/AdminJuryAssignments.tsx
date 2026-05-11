import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Trash2, ClipboardCheck, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { useHackathons, useDomains, useJuryAssignments, useCreateJuryAssignment, useDeleteJuryAssignment, useApprovedJuryUsers } from "@/hooks/useData";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function AdminJuryAssignments() {
  const { data: hackathons } = useHackathons();
  const [selectedHackathon, setSelectedHackathon] = useState("");
  const [selectedJury, setSelectedJury] = useState("");
  const [selectedDomain, setSelectedDomain] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: domains } = useDomains(selectedHackathon || undefined);
  const { data: juryUsers } = useApprovedJuryUsers();
  const { data: assignments, isLoading } = useJuryAssignments(selectedHackathon || undefined);
  const createAssignment = useCreateJuryAssignment();
  const deleteAssignment = useDeleteJuryAssignment();

  const handleAssign = async () => {
    if (!selectedHackathon || !selectedJury || !selectedDomain) {
      toast.error("Please select hackathon, jury member, and domain.");
      return;
    }
    // Check for duplicate
    const exists = assignments?.some(
      (a) => a.user_id === selectedJury && a.domain_id === selectedDomain
    );
    if (exists) {
      toast.error("This jury member is already assigned to this domain.");
      return;
    }
    try {
      await createAssignment.mutateAsync({
        hackathon_id: selectedHackathon,
        user_id: selectedJury,
        domain_id: selectedDomain,
      });
      toast.success("Jury member assigned successfully!");
      setSelectedJury("");
      setSelectedDomain("");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteAssignment.mutateAsync(deleteId);
      toast.success("Assignment removed.");
    } catch (err: any) {
      toast.error(err.message);
    }
    setDeleteId(null);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold">Jury Assignments</h1>
          <p className="text-muted-foreground text-sm">Assign jury members to domains for evaluation.</p>
        </motion.div>

        {/* Assignment Form */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5 text-primary" />
                New Assignment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Hackathon</label>
                  <Select value={selectedHackathon} onValueChange={(v) => { setSelectedHackathon(v); setSelectedDomain(""); }}>
                    <SelectTrigger className="bg-background/50 border-border/50 rounded-xl">
                      <SelectValue placeholder="Select hackathon" />
                    </SelectTrigger>
                    <SelectContent className="glass-card">
                      {(hackathons || []).map((h) => (
                        <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Jury Member</label>
                  <Select value={selectedJury} onValueChange={setSelectedJury}>
                    <SelectTrigger className="bg-background/50 border-border/50 rounded-xl">
                      <SelectValue placeholder="Select jury" />
                    </SelectTrigger>
                    <SelectContent className="glass-card">
                      {(juryUsers || []).map((j: any) => (
                        <SelectItem key={j.user_id} value={j.user_id}>
                          {j.profiles?.full_name || j.user_id}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Domain</label>
                  <Select value={selectedDomain} onValueChange={setSelectedDomain} disabled={!selectedHackathon}>
                    <SelectTrigger className="bg-background/50 border-border/50 rounded-xl">
                      <SelectValue placeholder="Select domain" />
                    </SelectTrigger>
                    <SelectContent className="glass-card">
                      {(domains || []).map((d) => (
                        <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button
                onClick={handleAssign}
                disabled={!selectedHackathon || !selectedJury || !selectedDomain || createAssignment.isPending}
                className="bg-gradient-to-r from-primary to-neon-blue hover:opacity-90 text-primary-foreground rounded-xl gap-2"
              >
                <Plus className="h-4 w-4" />
                {createAssignment.isPending ? "Assigning..." : "Assign Jury"}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Existing Assignments Table */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg">Current Assignments</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : !assignments || assignments.length === 0 ? (
                <p className="text-muted-foreground text-sm text-center py-8">No jury assignments yet.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Jury Member</TableHead>
                      <TableHead>Domain</TableHead>
                      <TableHead>Hackathon</TableHead>
                      <TableHead className="w-[80px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assignments.map((a: any) => (
                      <TableRow key={a.id}>
                        <TableCell className="font-medium">{a.profile_name || a.user_id}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{a.domain_name || "—"}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">{a.hackathon_name || "—"}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:bg-destructive/10 h-8 w-8"
                            onClick={() => setDeleteId(a.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent className="glass-card">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Assignment</AlertDialogTitle>
            <AlertDialogDescription>
              This jury member will no longer be able to evaluate submissions in this domain.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
}
