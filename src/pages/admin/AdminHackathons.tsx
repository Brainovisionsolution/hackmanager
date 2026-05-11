import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { useHackathons, useCreateHackathon, useUpdateHackathon } from "@/hooks/useData";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function AdminHackathons() {
  const { data: hackathons, isLoading } = useHackathons();
  const createHackathon = useCreateHackathon();
  const updateHackathon = useUpdateHackathon();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editId, setEditId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [winnerCount, setWinnerCount] = useState(3);
  const [maxTeamSize, setMaxTeamSize] = useState(4);
  const [instructions, setInstructions] = useState("");
  const [registrationDeadline, setRegistrationDeadline] = useState("");

  const handleCreate = async () => {
    if (!name.trim()) return toast.error("Name is required");
    try {
      await createHackathon.mutateAsync({
        name,
        description: description || undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        winner_count: winnerCount,
        max_team_size: maxTeamSize,
        instructions: instructions || undefined,
        registration_deadline: registrationDeadline || undefined,
      } as any);
      toast.success("Hackathon created! 🚀");
      setOpen(false);
      resetForm();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleEdit = (hack: any) => {
    setEditId(hack.id);
    setName(hack.name);
    setDescription(hack.description || "");
    setInstructions(hack.instructions || "");
    setStartDate(hack.start_date ? hack.start_date.slice(0, 16) : "");
    setEndDate(hack.end_date ? hack.end_date.slice(0, 16) : "");
    setRegistrationDeadline(hack.registration_deadline ? hack.registration_deadline.slice(0, 16) : "");
    setWinnerCount(hack.winner_count);
    setMaxTeamSize(hack.max_team_size ?? 4);
    setEditOpen(true);
  };

  const handleUpdate = async () => {
    if (!name.trim()) return toast.error("Name is required");
    try {
      await updateHackathon.mutateAsync({
        id: editId,
        name,
        description: description || null,
        instructions: instructions || null,
        start_date: startDate || null,
        end_date: endDate || null,
        registration_deadline: registrationDeadline || null,
        winner_count: winnerCount,
        max_team_size: maxTeamSize,
      });
      toast.success("Hackathon updated!");
      setEditOpen(false);
      resetForm();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const { error } = await supabase.from("hackathons").delete().eq("id", deleteId);
      if (error) throw error;
      toast.success("Hackathon deleted");
      qc.invalidateQueries({ queryKey: ["hackathons"] });
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setDeleteId(null);
    }
  };

  const handleToggleActive = async (id: string, currentlyActive: boolean) => {
    try {
      await updateHackathon.mutateAsync({ id, is_active: !currentlyActive });
      toast.success(currentlyActive ? "Hackathon deactivated" : "Hackathon activated");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const resetForm = () => {
    setName("");
    setDescription("");
    setStartDate("");
    setEndDate("");
    setWinnerCount(3);
    setMaxTeamSize(4);
    setInstructions("");
    setRegistrationDeadline("");
    setEditId("");
  };

  const formContent = (onSubmit: () => void, isPending: boolean, label: string) => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Name</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="HackFest 2026" className="bg-background/50 border-border/50" />
      </div>
      <div className="space-y-2">
        <Label>Description</Label>
        <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe your hackathon..." className="bg-background/50 border-border/50" />
      </div>
      <div className="space-y-2">
        <Label>Instructions</Label>
        <Textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Instructions for participants..." className="bg-background/50 border-border/50" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Start Date</Label>
          <Input type="datetime-local" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-background/50 border-border/50" />
        </div>
        <div className="space-y-2">
          <Label>End Date</Label>
          <Input type="datetime-local" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-background/50 border-border/50" />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Registration Deadline</Label>
        <Input type="datetime-local" value={registrationDeadline} onChange={(e) => setRegistrationDeadline(e.target.value)} className="bg-background/50 border-border/50" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Winner Count</Label>
          <Input type="number" value={winnerCount} onChange={(e) => setWinnerCount(Number(e.target.value))} min={1} max={20} className="bg-background/50 border-border/50" />
        </div>
        <div className="space-y-2">
          <Label>Max Team Size</Label>
          <Input type="number" value={maxTeamSize} onChange={(e) => setMaxTeamSize(Number(e.target.value))} min={1} max={20} className="bg-background/50 border-border/50" />
        </div>
      </div>
      <Button onClick={onSubmit} disabled={isPending} className="w-full bg-gradient-to-r from-primary to-neon-blue hover:opacity-90 text-primary-foreground rounded-xl">
        {isPending ? "Saving..." : label}
      </Button>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Hackathons</h1>
            <p className="text-muted-foreground text-sm">Create and manage hackathon events.</p>
          </div>
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-primary to-neon-blue hover:opacity-90 text-primary-foreground rounded-xl gap-2">
                <Plus className="h-4 w-4" /> New Hackathon
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-card">
              <DialogHeader>
                <DialogTitle>Create Hackathon</DialogTitle>
              </DialogHeader>
              {formContent(handleCreate, createHackathon.isPending, "Create")}
            </DialogContent>
          </Dialog>
        </motion.div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : !hackathons || hackathons.length === 0 ? (
          <Card className="glass-card p-8 text-center">
            <p className="text-muted-foreground">No hackathons yet. Create your first one!</p>
          </Card>
        ) : (
          <div className="grid gap-4">
            {hackathons.map((hack, i) => (
              <motion.div key={hack.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="glass-card-hover">
                  <CardContent className="flex items-center justify-between p-6">
                    <div>
                      <h3 className="text-lg font-semibold">{hack.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {hack.start_date ? new Date(hack.start_date).toLocaleDateString() : "No start date"}
                        {hack.end_date ? ` – ${new Date(hack.end_date).toLocaleDateString()}` : ""}
                        {" • "}Top {hack.winner_count} winners
                        {" • "}Max {hack.max_team_size} members/team
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={`cursor-pointer ${hack.is_active ? "status-completed" : "status-pending"}`}
                        onClick={() => handleToggleActive(hack.id, hack.is_active)}
                      >
                        {hack.is_active ? "Active" : "Inactive"}
                      </Badge>
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(hack)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => setDeleteId(hack.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={(v) => { setEditOpen(v); if (!v) resetForm(); }}>
        <DialogContent className="glass-card">
          <DialogHeader>
            <DialogTitle>Edit Hackathon</DialogTitle>
          </DialogHeader>
          {formContent(handleUpdate, updateHackathon.isPending, "Save Changes")}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent className="glass-card">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Hackathon</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this hackathon? This action cannot be undone and will remove all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
}
