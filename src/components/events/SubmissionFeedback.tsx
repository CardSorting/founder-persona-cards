import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useSubmissionReviews, usePostReview } from "@/hooks/useEventExtras";
import { Submission } from "@/hooks/useEvents";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MessageSquare, ThumbsUp, AlertTriangle, Loader2, ExternalLink, GitBranch, Video } from "lucide-react";

interface Props {
  submissions: Submission[];
}

export default function SubmissionFeedback({ submissions }: Props) {
  if (!submissions || submissions.length === 0) {
    return <p className="text-muted-foreground text-sm">No submissions to review.</p>;
  }

  return (
    <div className="space-y-4">
      <h3 className="font-display text-lg font-semibold flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-primary" />Submission Reviews
      </h3>
      {submissions.map(sub => (
        <SubmissionReviewCard key={sub.id} submission={sub} />
      ))}
    </div>
  );
}

function SubmissionReviewCard({ submission }: { submission: Submission }) {
  const { user } = useAuth();
  const { data: reviews, isLoading } = useSubmissionReviews(submission.id);
  const postReview = usePostReview();
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [strengths, setStrengths] = useState("");
  const [improvements, setImprovements] = useState("");

  const handleSubmit = async () => {
    await postReview.mutateAsync({ submissionId: submission.id, overall_feedback: feedback, strengths, improvements });
    setOpen(false); setFeedback(""); setStrengths(""); setImprovements("");
  };

  const hasReviewed = reviews?.some(r => r.reviewer_id === user?.id);

  return (
    <Card className="border-border/50 bg-card/80">
      <CardContent className="p-5 space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <h4 className="font-display text-base font-semibold">{submission.title}</h4>
            {submission.teams && <p className="text-xs text-muted-foreground">by {submission.teams.name}</p>}
          </div>
          <div className="flex items-center gap-2">
            {reviews && reviews.length > 0 && <Badge variant="secondary" className="text-[10px]">{reviews.length} review{reviews.length !== 1 ? "s" : ""}</Badge>}
            {hasReviewed && <Badge variant="outline" className="text-[10px]">Reviewed</Badge>}
          </div>
        </div>

        {submission.description && <p className="text-sm text-muted-foreground line-clamp-2">{submission.description}</p>}

        <div className="flex gap-3">
          {submission.demo_url && <a href={submission.demo_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline"><ExternalLink className="h-3 w-3" />Demo</a>}
          {submission.repo_url && <a href={submission.repo_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline"><GitBranch className="h-3 w-3" />Repo</a>}
          {submission.video_url && <a href={submission.video_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline"><Video className="h-3 w-3" />Video</a>}
        </div>

        {/* Existing reviews */}
        {reviews && reviews.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-border/30">
            {reviews.map(r => (
              <div key={r.id} className="bg-muted/30 rounded-lg p-3 space-y-1.5">
                <p className="text-sm">{r.overall_feedback}</p>
                {r.strengths && (
                  <div className="flex items-start gap-1.5">
                    <ThumbsUp className="h-3 w-3 text-primary shrink-0 mt-0.5" />
                    <p className="text-xs text-muted-foreground">{r.strengths}</p>
                  </div>
                )}
                {r.improvements && (
                  <div className="flex items-start gap-1.5">
                    <AlertTriangle className="h-3 w-3 text-muted-foreground shrink-0 mt-0.5" />
                    <p className="text-xs text-muted-foreground">{r.improvements}</p>
                  </div>
                )}
                <p className="text-[10px] text-muted-foreground">{new Date(r.created_at).toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}

        {/* Write review */}
        {user && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant={hasReviewed ? "outline" : "default"} className="w-full font-display text-xs">
                <MessageSquare className="mr-1.5 h-3.5 w-3.5" />{hasReviewed ? "Add Another Review" : "Write Review"}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle className="font-display">Review: {submission.title}</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2"><Label>Overall Feedback</Label><Textarea value={feedback} onChange={e => setFeedback(e.target.value)} rows={3} placeholder="Your overall assessment..." /></div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-1.5"><ThumbsUp className="h-3.5 w-3.5 text-primary" />Strengths</Label>
                  <Textarea value={strengths} onChange={e => setStrengths(e.target.value)} rows={2} placeholder="What stood out positively..." />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-1.5"><AlertTriangle className="h-3.5 w-3.5" />Areas for Improvement</Label>
                  <Textarea value={improvements} onChange={e => setImprovements(e.target.value)} rows={2} placeholder="Suggestions for improvement..." />
                </div>
                <Button className="w-full font-display" onClick={handleSubmit} disabled={!feedback || postReview.isPending}>
                  {postReview.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Submit Review
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  );
}
