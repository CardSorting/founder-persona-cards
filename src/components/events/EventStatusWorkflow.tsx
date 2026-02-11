import { EVENT_STATUSES, useUpdateEventStatus } from "@/hooks/useEventExtras";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, ChevronRight } from "lucide-react";

interface Props {
  eventId: string;
  currentStatus: string | null;
}

export default function EventStatusWorkflow({ eventId, currentStatus }: Props) {
  const updateStatus = useUpdateEventStatus();
  const currentIdx = EVENT_STATUSES.findIndex(s => s.value === currentStatus);

  return (
    <div className="border border-border/50 rounded-2xl p-4 bg-card/50 space-y-3">
      <h4 className="font-display text-sm font-semibold text-muted-foreground uppercase tracking-wider">Event Lifecycle</h4>
      <div className="flex flex-wrap items-center gap-1.5">
        {EVENT_STATUSES.map((s, i) => {
          const isActive = s.value === currentStatus;
          const isPast = i < currentIdx;
          return (
            <div key={s.value} className="flex items-center gap-1">
              <Button
                size="sm"
                variant={isActive ? "default" : isPast ? "secondary" : "outline"}
                className={`text-xs font-display h-8 ${isActive ? "" : "opacity-70"}`}
                onClick={() => updateStatus.mutate({ eventId, status: s.value })}
                disabled={updateStatus.isPending}
              >
                {updateStatus.isPending ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <span className="mr-1">{s.icon}</span>}
                {s.label}
              </Button>
              {i < EVENT_STATUSES.length - 1 && <ChevronRight className="h-3 w-3 text-muted-foreground" />}
            </div>
          );
        })}
      </div>
      {currentStatus && (
        <Badge variant="outline" className="text-[10px] capitalize">{EVENT_STATUSES.find(s => s.value === currentStatus)?.icon} Currently: {EVENT_STATUSES.find(s => s.value === currentStatus)?.label || currentStatus}</Badge>
      )}
    </div>
  );
}
