import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Submission } from "@/hooks/useEvents";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Award } from "lucide-react";

interface LeaderboardEntry {
  submission: Submission;
  totalAvg: number;
  judgeCount: number;
  criteriaAvgs: Record<string, number>;
}

interface Props {
  submissions: Submission[];
  judgingCriteria: any[] | null;
}

const RANK_ICONS = [
  <Trophy key="1" className="h-5 w-5 text-primary" />,
  <Medal key="2" className="h-5 w-5 text-muted-foreground" />,
  <Award key="3" className="h-5 w-5 text-accent-foreground" />,
];

export default function Leaderboard({ submissions, judgingCriteria }: Props) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!submissions || submissions.length === 0) {
      setEntries([]);
      setLoading(false);
      return;
    }

    async function fetchScores() {
      const ids = submissions.map(s => s.id);
      const { data: scores } = await supabase
        .from("judging_scores")
        .select("*")
        .in("submission_id", ids);

      if (!scores) { setLoading(false); return; }

      const bySubmission: Record<string, any[]> = {};
      scores.forEach(s => {
        if (!bySubmission[s.submission_id]) bySubmission[s.submission_id] = [];
        bySubmission[s.submission_id].push(s);
      });

      const result: LeaderboardEntry[] = submissions.map(sub => {
        const subScores = bySubmission[sub.id] || [];
        const judges = new Set(subScores.map(s => s.judge_id));
        const byKey: Record<string, { total: number; count: number }> = {};
        subScores.forEach(s => {
          if (!byKey[s.criteria_key]) byKey[s.criteria_key] = { total: 0, count: 0 };
          byKey[s.criteria_key].total += s.score;
          byKey[s.criteria_key].count += 1;
        });
        const criteriaAvgs: Record<string, number> = {};
        let totalAvg = 0;
        Object.entries(byKey).forEach(([key, v]) => {
          const avg = v.total / v.count;
          criteriaAvgs[key] = avg;
          totalAvg += avg;
        });
        return { submission: sub, totalAvg, judgeCount: judges.size, criteriaAvgs };
      });

      result.sort((a, b) => b.totalAvg - a.totalAvg);
      setEntries(result);
      setLoading(false);
    }

    fetchScores();
  }, [submissions]);

  if (loading) return <p className="text-muted-foreground text-sm">Loading leaderboard...</p>;
  if (entries.length === 0) return <p className="text-muted-foreground text-sm">No submissions to rank.</p>;

  const maxScore = Math.max(...entries.map(e => e.totalAvg), 1);

  return (
    <div className="space-y-3">
      {entries.map((entry, i) => {
        const barWidth = maxScore > 0 ? (entry.totalAvg / maxScore) * 100 : 0;
        return (
          <Card key={entry.submission.id} className={`border-border/50 bg-card/80 ${i < 3 ? "ring-1 ring-primary/20" : ""}`}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center shrink-0">
                  {i < 3 ? RANK_ICONS[i] : <span className="text-sm font-display font-bold text-muted-foreground">#{i + 1}</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-display text-sm font-semibold truncate">{entry.submission.title}</h4>
                    {entry.submission.teams && (
                      <Badge variant="outline" className="text-[9px] shrink-0">{entry.submission.teams.name}</Badge>
                    )}
                  </div>
                  <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 bg-primary rounded-full transition-all duration-500"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-muted-foreground">{entry.judgeCount} judge{entry.judgeCount !== 1 ? "s" : ""}</span>
                    <div className="flex gap-2">
                      {Object.entries(entry.criteriaAvgs).map(([key, avg]) => (
                        <span key={key} className="text-[10px] text-muted-foreground capitalize">
                          {key.replace(/_/g, " ")}: {avg.toFixed(1)}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xl font-display font-bold text-primary">{entry.totalAvg.toFixed(1)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
