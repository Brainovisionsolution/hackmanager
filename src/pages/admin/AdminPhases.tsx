import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Plus, Timer, Trash2, ListChecks } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { usePhases, useCreatePhase, useUpdatePhase, useDeletePhase, useHackathons, usePhaseTasks, useCreatePhaseTask, useDeletePhaseTask } from "@/hooks/useData";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

function PhaseTasksDialog({ phaseId, phaseName }: { phaseId: string; phaseName: string }) {
  const { data: tasks, isLoading } = usePhaseTasks(phaseId);
  const createTask = useCreatePhaseTask();
  const deleteTask = useDeletePhaseTask();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isRequired, setIsRequired] = useState(true);

  const handleAdd = async () => {
    if (!title.trim()) return toast.error("Task title is required");
    try {
      await createTask.mutateAsync({
        phase_id: phaseId,
        title: title.trim(),
        description: description.trim() || undefined,
        is_required: isRequired,
        sort_order: (tasks?.length || 0) + 1,
      });
      toast.success("Task added!");
      setTitle("");
      setDescription("");
      setIsRequired(true);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Define deliverables students must complete for <strong>{phaseName}</strong>.</p>
      
      {isLoading ? (
        <div className="flex justify-center py-4">
          <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {(tasks || []).map((task) => (
            <div key={task.id} className="flex items-center justify-between p-3 rounded-xl bg-background/30 border border-border/30">
              <div>
                <p className="text-sm font-medium">{task.title}</p>
                {task.description && <p className="text-xs text-muted-foreground">{task.description}</p>}
                <Badge variant="outline" className={`text-[10px] mt-1 ${task.is_required ? "status-evaluated" : "status-pending"}`}>
                  {task.is_required ? "Required" : "Optional"}
                </Badge>
              </div>
              <Button
                size="sm" variant="ghost"
                className="h-8 w-8 p-0 text-destructive hover:bg-destructive/20"
                onClick={async () => {
                  try {
                    await deleteTask.mutateAsync(task.id);
                    toast.success("Task removed");
                  } catch (err: any) {
                    toast.error(err.message);
                  }
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
          {(!tasks || tasks.length === 0) && (
            <p className="text-xs text-muted-foreground text-center py-2">No tasks yet.</p>
          )}
        </div>
      )}

      <div className="border-t border-border/30 pt-4 space-y-3">
        <div className="space-y-2">
          <Label>Task Title</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Submit Problem Statement" className="bg-background/50 border-border/50" />
        </div>
        <div className="space-y-2">
          <Label>Description (optional)</Label>
          <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief description..." className="bg-background/50 border-border/50" />
        </div>
        <div className="flex items-center gap-2">
          <Checkbox checked={isRequired} onCheckedChange={(v) => setIsRequired(!!v)} id="required-check" />
          <Label htmlFor="required-check" className="text-sm">Required</Label>
        </div>
        <Button onClick={handleAdd} disabled={createTask.isPending} className="w-full bg-gradient-to-r from-primary to-neon-blue hover:opacity-90 text-primary-foreground rounded-xl">
          Add Task
        </Button>
      </div>
    </div>
  );
}

export default function AdminPhases() {
  const { data: hackathons } = useHackathons();
  const { data: phases, isLoading } = usePhases();
  const createPhase = useCreatePhase();
  const updatePhase = useUpdatePhase();
  const deletePhase = useDeletePhase();
  const [open, setOpen] = useState(false);
  const [tasksPhase, setTasksPhase] = useState<{ id: string; name: string } | null>(null);
  const [name, setName] = useState("");
  const [hackathonId, setHackathonId] = useState("");
  const [maxMarks, setMaxMarks] = useState(100);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [timerEnabled, setTimerEnabled] = useState(true);

  const handleCreate = async () => {
    if (!name.trim() || !hackathonId) return toast.error("Name and hackathon are required");
    try {
      await createPhase.mutateAsync({
        name,
        hackathon_id: hackathonId,
        max_marks: maxMarks,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        timer_enabled: timerEnabled,
        sort_order: (phases?.length || 0) + 1,
      });
      toast.success("Phase created!");
      setOpen(false);
      setName("");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    try {
      await updatePhase.mutateAsync({ id, is_active: !current });
      toast.success(`Phase ${!current ? "activated" : "deactivated"}`);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Phases</h1>
            <p className="text-muted-foreground text-sm">Configure hackathon phases, timers, and tasks.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-primary to-neon-blue hover:opacity-90 text-primary-foreground rounded-xl gap-2">
                <Plus className="h-4 w-4" /> Add Phase
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-card">
              <DialogHeader>
                <DialogTitle>Create Phase</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Hackathon</Label>
                  <Select value={hackathonId} onValueChange={setHackathonId}>
                    <SelectTrigger className="bg-background/50 border-border/50">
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
                  <Label>Phase Name</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Phase 1: Ideation" className="bg-background/50 border-border/50" />
                </div>
                <div className="space-y-2">
                  <Label>Max Marks</Label>
                  <Input type="number" value={maxMarks} onChange={(e) => setMaxMarks(Number(e.target.value))} className="bg-background/50 border-border/50 w-24" />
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
                <div className="flex items-center justify-between">
                  <Label>Enable Timer</Label>
                  <Switch checked={timerEnabled} onCheckedChange={setTimerEnabled} />
                </div>
                <Button onClick={handleCreate} disabled={createPhase.isPending} className="w-full bg-gradient-to-r from-primary to-neon-blue hover:opacity-90 text-primary-foreground rounded-xl">
                  Create
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </motion.div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : !phases || phases.length === 0 ? (
          <Card className="glass-card p-8 text-center">
            <p className="text-muted-foreground">No phases yet. Create your first one!</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {phases.map((phase, i) => (
              <motion.div key={phase.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="glass-card-hover">
                  <CardContent className="flex items-center justify-between p-6">
                    <div className="flex items-center gap-4">
                      <Timer className="h-5 w-5 text-primary" />
                      <div>
                        <h3 className="font-semibold">{phase.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          Max: {phase.max_marks} marks
                          {phase.end_date && ` • Deadline: ${new Date(phase.end_date).toLocaleString()}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-xl gap-1.5 text-xs"
                        onClick={() => setTasksPhase({ id: phase.id, name: phase.name })}
                      >
                        <ListChecks className="h-3.5 w-3.5" /> Tasks
                      </Button>
                      <Badge
                        variant="outline"
                        className={phase.is_active ? "status-evaluated cursor-pointer" : "status-pending cursor-pointer"}
                        onClick={() => toggleActive(phase.id, phase.is_active)}
                      >
                        {phase.is_active ? "Active" : "Inactive"}
                      </Badge>
                      <Badge variant="outline" className={phase.timer_enabled ? "status-completed" : "status-pending"}>
                        Timer {phase.timer_enabled ? "On" : "Off"}
                      </Badge>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 text-destructive hover:bg-destructive/20"
                        onClick={async () => {
                          if (!confirm("Delete this phase?")) return;
                          try {
                            await deletePhase.mutateAsync(phase.id);
                            toast.success("Phase deleted");
                          } catch (err: any) {
                            toast.error(err.message);
                          }
                        }}
                      >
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

      {/* Manage Tasks Dialog */}
      <Dialog open={!!tasksPhase} onOpenChange={(v) => !v && setTasksPhase(null)}>
        <DialogContent className="glass-card">
          <DialogHeader>
            <DialogTitle>Manage Tasks — {tasksPhase?.name}</DialogTitle>
          </DialogHeader>
          {tasksPhase && <PhaseTasksDialog phaseId={tasksPhase.id} phaseName={tasksPhase.name} />}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
