import { useState } from "react";
import { useSchedule, useAddScheduleItem, useDeleteScheduleItem } from "@/hooks/useEventExtras";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarDays, Clock, MapPin, Plus, Loader2, Trash2 } from "lucide-react";

const CATEGORIES = [
  { value: "general", label: "General", color: "secondary" },
  { value: "workshop", label: "Workshop", color: "default" },
  { value: "keynote", label: "Keynote", color: "default" },
  { value: "break", label: "Break", color: "outline" },
  { value: "deadline", label: "Deadline", color: "destructive" },
  { value: "social", label: "Social", color: "secondary" },
];

interface Props {
  eventId: string;
  isCreator: boolean;
}

export default function SchedulePanel({ eventId, isCreator }: Props) {
  const { data: items, isLoading } = useSchedule(eventId);
  const addItem = useAddScheduleItem();
  const deleteItem = useDeleteScheduleItem();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("general");

  const handleAdd = async () => {
    await addItem.mutateAsync({ event_id: eventId, title, description: desc || undefined, starts_at: startsAt, ends_at: endsAt || undefined, location: location || undefined, category });
    setOpen(false); setTitle(""); setDesc(""); setStartsAt(""); setEndsAt(""); setLocation(""); setCategory("general");
  };

  // Group by date
  const grouped: Record<string, typeof items> = {};
  items?.forEach(item => {
    const day = new Date(item.starts_at).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
    if (!grouped[day]) grouped[day] = [];
    grouped[day]!.push(item);
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-primary" />Schedule
        </h3>
        {isCreator && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="font-display"><Plus className="mr-2 h-4 w-4" />Add Item</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle className="font-display">Add Schedule Item</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2"><Label>Title</Label><Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Opening Ceremony" /></div>
                <div className="space-y-2"><Label>Description</Label><Textarea value={desc} onChange={e => setDesc(e.target.value)} rows={2} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2"><Label>Starts At</Label><Input type="datetime-local" value={startsAt} onChange={e => setStartsAt(e.target.value)} /></div>
                  <div className="space-y-2"><Label>Ends At</Label><Input type="datetime-local" value={endsAt} onChange={e => setEndsAt(e.target.value)} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2"><Label>Location</Label><Input value={location} onChange={e => setLocation(e.target.value)} placeholder="Main Stage" /></div>
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
                <Button className="w-full font-display" onClick={handleAdd} disabled={!title || !startsAt || addItem.isPending}>
                  {addItem.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Add to Schedule
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {isLoading && <p className="text-muted-foreground text-sm">Loading...</p>}
      {(!items || items.length === 0) && !isLoading && <p className="text-muted-foreground text-sm">No schedule items yet.</p>}

      {Object.entries(grouped).map(([day, dayItems]) => (
        <div key={day}>
          <h4 className="font-display text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 mt-4">{day}</h4>
          <div className="space-y-2">
            {dayItems?.map(item => {
              const catInfo = CATEGORIES.find(c => c.value === item.category);
              const start = new Date(item.starts_at);
              const end = item.ends_at ? new Date(item.ends_at) : null;
              return (
                <Card key={item.id} className="border-border/50 bg-card/80">
                  <CardContent className="p-3 flex items-start gap-3">
                    <div className="text-center shrink-0 min-w-[3.5rem]">
                      <p className="text-xs font-display font-bold text-primary">{start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                      {end && <p className="text-[10px] text-muted-foreground">{end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h5 className="font-display text-sm font-semibold truncate">{item.title}</h5>
                        <Badge variant={catInfo?.color as any || "secondary"} className="text-[9px] capitalize shrink-0">{item.category}</Badge>
                      </div>
                      {item.description && <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>}
                      {item.location && <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-1"><MapPin className="h-2.5 w-2.5" />{item.location}</p>}
                    </div>
                    {isCreator && (
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 shrink-0"
                        onClick={() => deleteItem.mutate({ id: item.id, eventId })}>
                        <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
