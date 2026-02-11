import { useState } from "react";
import { useAnnouncements, usePostAnnouncement } from "@/hooks/useEventExtras";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Megaphone, Pin, Loader2 } from "lucide-react";

interface Props {
  eventId: string;
  isCreator: boolean;
}

export default function AnnouncementsPanel({ eventId, isCreator }: Props) {
  const { data: announcements, isLoading } = useAnnouncements(eventId);
  const post = usePostAnnouncement();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [pinned, setPinned] = useState(false);

  const handlePost = async () => {
    await post.mutateAsync({ eventId, title, content, pinned });
    setOpen(false); setTitle(""); setContent(""); setPinned(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold flex items-center gap-2">
          <Megaphone className="h-5 w-5 text-primary" />Announcements
        </h3>
        {isCreator && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="font-display"><Megaphone className="mr-2 h-4 w-4" />Post Announcement</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle className="font-display">New Announcement</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2"><Label>Title</Label><Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Important update..." /></div>
                <div className="space-y-2"><Label>Content</Label><Textarea value={content} onChange={e => setContent(e.target.value)} rows={4} placeholder="Details..." /></div>
                <div className="flex items-center gap-2">
                  <Checkbox id="pinned" checked={pinned} onCheckedChange={(v) => setPinned(!!v)} />
                  <Label htmlFor="pinned" className="text-sm">Pin to top</Label>
                </div>
                <Button className="w-full font-display" onClick={handlePost} disabled={!title || post.isPending}>
                  {post.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Post
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {isLoading && <p className="text-muted-foreground text-sm">Loading...</p>}
      {(!announcements || announcements.length === 0) && !isLoading && <p className="text-muted-foreground text-sm">No announcements yet.</p>}

      {announcements?.map(a => (
        <Card key={a.id} className={`border-border/50 bg-card/80 ${a.pinned ? "ring-1 ring-primary/30" : ""}`}>
          <CardContent className="p-4">
            <div className="flex items-start gap-2 mb-1">
              {a.pinned && <Pin className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />}
              <h4 className="font-display text-sm font-semibold">{a.title}</h4>
            </div>
            {a.content && <p className="text-sm text-muted-foreground mt-1">{a.content}</p>}
            <p className="text-[10px] text-muted-foreground mt-2">{new Date(a.created_at).toLocaleString()}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
