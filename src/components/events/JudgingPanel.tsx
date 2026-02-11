import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useJudgingScores, useSubmitScore, Submission } from "@/hooks/useEvents";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Star, Loader2, ExternalLink, GitBranch, Video } from "lucide-react";

interface JudgingCriteria {
  key: string;
  label: string;
  description: string;
  max_score: number;
}

const DEFAULT_CRITERIA: JudgingCriteria[] = [
  { key: "innovation", label: "Innovation", description: "Originality and creativity of the idea", max_score: 10 },
  { key: "execution", label: "Execution", description: "Technical quality and completeness", max_score: 10 },
  { key: "impact", label: "Impact", description: "Potential impact and real-world applicability", max_score: 10 },
  { key: "presentation", label: "Presentation", description: "Clarity of demo and documentation", max_score: 10 },
];

function parseCriteria(raw: any[] | null): JudgingCriteria[] {
  if (!raw || raw.length === 0) return DEFAULT_CRITERIA;
  return raw.map((c: any) => ({
    key: c.key || c.label?.toLowerCase().replace(/\s+/g, "_") || "criteria",
    label: c.label || c.key || "Criteria",
    description: c.description || "",
    max_score: c.max_score || 10,
  }));
}

interface Props {
  submissions: Submission[];
  judgingCriteria: any[] | null;
}

export default function JudgingPanel({ submissions, judgingCriteria }: Props) {
  const criteria = parseCriteria(judgingCriteria);

  if (!submissions || submissions.length === 0) {
    return <p className="text-muted-foreground text-sm">No submissions to judge yet.</p>;
  }

  return (
    <div className="space-y-4">
      {submissions.map((sub) => (
        <SubmissionJudgeCard key={sub.id} submission={sub} criteria={criteria} />
      ))}
    </div>
  );
}

function SubmissionJudgeCard({ submission, criteria }: { submission: Submission; criteria: JudgingCriteria[] }) {
  const { user } = useAuth();
  const { data: scores, isLoading } = useJudgingScores(submission.id);
  const submitScore = useSubmitScore();
  const [open, setOpen] = useState(false);
  const [localScores, setLocalScores] = useState<Record<string, number>>({});
  const [comments, setComments] = useState<Record<string, string>>({});

  const myScores = scores?.filter((s: any) => s.judge_id === user?.id) || [];
  const allScores = scores || [];

  // Compute averages per criteria
  const avgByKey: Record<string, { total: number; count: number }> = {};
  allScores.forEach((s: any) => {
    if (!avgByKey[s.criteria_key]) avgByKey[s.criteria_key] = { total: 0, count: 0 };
    avgByKey[s.criteria_key].total += s.score;
    avgByKey[s.criteria_key].count += 1;
  });

  const totalAvg = Object.values(avgByKey).reduce((sum, v) => sum + (v.count ? v.total / v.count : 0), 0);
  const judgeCount = new Set(allScores.map((s: any) => s.judge_id)).size;
  const hasScored = myScores.length > 0;

  // Pre-fill with existing scores when opening
  const handleOpen = (isOpen: boolean) => {
    if (isOpen && myScores.length > 0) {
      const existing: Record<string, number> = {};
      const existingComments: Record<string, string> = {};
      myScores.forEach((s: any) => {
        existing[s.criteria_key] = s.score;
        if (s.comment) existingComments[s.criteria_key] = s.comment;
      });
      setLocalScores(existing);
      setComments(existingComments);
    }
    setOpen(isOpen);
  };

  const handleSaveAll = async () => {
    for (const c of criteria) {
      const score = localScores[c.key] ?? 5;
      await submitScore.mutateAsync({
        submissionId: submission.id,
        criteriaKey: c.key,
        score,
        comment: comments[c.key] || undefined,
      });
    }
    setOpen(false);
  };

  return (
    <Card className="border-border/50 bg-card/80">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1 min-w-0">
            <h4 className="font-display text-base font-semibold">{submission.title}</h4>
            {submission.teams && <p className="text-xs text-muted-foreground">by {submission.teams.name}</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="text-right">
              <p className="text-lg font-display font-bold text-primary">{totalAvg.toFixed(1)}</p>
              <p className="text-[10px] text-muted-foreground">{judgeCount} judge{judgeCount !== 1 ? "s" : ""}</p>
            </div>
            {hasScored && <Badge variant="secondary" className="text-[10px]">Scored</Badge>}
          </div>
        </div>

        {submission.description && <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{submission.description}</p>}

        <div className="flex flex-wrap gap-1.5 mb-3">
          {submission.tags?.map(tag => <Badge key={tag} variant="secondary" className="text-[9px]">{tag}</Badge>)}
        </div>

        <div className="flex gap-3 mb-3">
          {submission.demo_url && (
            <a href={submission.demo_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline">
              <ExternalLink className="h-3 w-3" />Demo
            </a>
          )}
          {submission.repo_url && (
            <a href={submission.repo_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline">
              <GitBranch className="h-3 w-3" />Repo
            </a>
          )}
          {submission.video_url && (
            <a href={submission.video_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline">
              <Video className="h-3 w-3" />Video
            </a>
          )}
        </div>

        {/* Criteria breakdown */}
        {allScores.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
            {criteria.map(c => {
              const avg = avgByKey[c.key];
              return (
                <div key={c.key} className="bg-muted/40 rounded-lg p-2 text-center">
                  <p className="text-[10px] text-muted-foreground font-display">{c.label}</p>
                  <p className="text-sm font-bold font-display">{avg ? (avg.total / avg.count).toFixed(1) : "—"}<span className="text-[10px] text-muted-foreground">/{c.max_score}</span></p>
                </div>
              );
            })}
          </div>
        )}

        {user && (
          <Dialog open={open} onOpenChange={handleOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant={hasScored ? "outline" : "default"} className="w-full font-display text-xs">
                <Star className="mr-1.5 h-3.5 w-3.5" />{hasScored ? "Update Scores" : "Score This Project"}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="font-display">Judge: {submission.title}</DialogTitle>
              </DialogHeader>
              <div className="space-y-5">
                {criteria.map(c => (
                  <div key={c.key} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-display font-semibold">{c.label}</p>
                        {c.description && <p className="text-[11px] text-muted-foreground">{c.description}</p>}
                      </div>
                      <span className="text-lg font-display font-bold text-primary min-w-[3rem] text-right">
                        {localScores[c.key] ?? 5}/{c.max_score}
                      </span>
                    </div>
                    <Slider
                      min={0}
                      max={c.max_score}
                      step={1}
                      value={[localScores[c.key] ?? 5]}
                      onValueChange={([v]) => setLocalScores(prev => ({ ...prev, [c.key]: v }))}
                    />
                    <Textarea
                      value={comments[c.key] || ""}
                      onChange={e => setComments(prev => ({ ...prev, [c.key]: e.target.value }))}
                      placeholder={`Optional comment on ${c.label.toLowerCase()}...`}
                      rows={2}
                      className="text-xs"
                    />
                  </div>
                ))}
                <Button className="w-full font-display" onClick={handleSaveAll} disabled={submitScore.isPending}>
                  {submitScore.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save All Scores
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  );
}
