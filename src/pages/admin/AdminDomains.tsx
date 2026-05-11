import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { useDomains, useCreateDomain, useDeleteDomain, useHackathons } from "@/hooks/useData";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AdminDomains() {
  const { data: hackathons } = useHackathons();
  const { data: domains, isLoading } = useDomains();
  const createDomain = useCreateDomain();
  const deleteDomain = useDeleteDomain();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [hackathonId, setHackathonId] = useState("");

  const handleCreate = async () => {
    if (!name.trim() || !hackathonId) return toast.error("Name and hackathon are required");
    try {
      await createDomain.mutateAsync({ name, hackathon_id: hackathonId });
      toast.success("Domain created!");
      setOpen(false);
      setName("");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this domain?")) return;
    try {
      await deleteDomain.mutateAsync(id);
      toast.success("Domain deleted");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const getHackathonName = (hackathonId: string) => {
    return hackathons?.find((h) => h.id === hackathonId)?.name || "Unknown";
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Domains</h1>
            <p className="text-muted-foreground text-sm">Manage hackathon domains.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-primary to-neon-blue hover:opacity-90 text-primary-foreground rounded-xl gap-2">
                <Plus className="h-4 w-4" /> Add Domain
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-card">
              <DialogHeader>
                <DialogTitle>Create Domain</DialogTitle>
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
                  <Label>Domain Name</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="AI / Machine Learning" className="bg-background/50 border-border/50" />
                </div>
                <Button onClick={handleCreate} disabled={createDomain.isPending} className="w-full bg-gradient-to-r from-primary to-neon-blue hover:opacity-90 text-primary-foreground rounded-xl">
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
        ) : !domains || domains.length === 0 ? (
          <Card className="glass-card p-8 text-center">
            <p className="text-muted-foreground">No domains yet. Create your first one!</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {domains.map((domain, i) => (
              <motion.div key={domain.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="glass-card-hover">
                  <CardContent className="p-6 flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{domain.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{domain.description || "No description"}</p>
                      <Badge variant="outline" className="mt-1 text-[10px]">{getHackathonName(domain.hackathon_id)}</Badge>
                    </div>
                    <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => handleDelete(domain.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
