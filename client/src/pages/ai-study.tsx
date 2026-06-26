import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Brain, Sparkles, BookOpen, Target, Clock, X, RefreshCw, Lightbulb } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { PriorityBadge } from "@/components/priority-badge";
import { PageSkeleton } from "@/components/loading-skeleton";
import { formatShortDate } from "@/lib/format";
import type { StudyRecommendation } from "@shared/schema";

const typeIcons: Record<string, typeof Brain> = {
  study_tip: Lightbulb,
  focus: Target,
  review: BookOpen,
  schedule: Clock,
};

const typeColors: Record<string, string> = {
  study_tip: "bg-chart-4/10 text-chart-4",
  focus: "bg-chart-1/10 text-chart-1",
  review: "bg-chart-2/10 text-chart-2",
  schedule: "bg-chart-5/10 text-chart-5",
};

export default function AIStudyPage() {
  const { toast } = useToast();
  const [generating, setGenerating] = useState(false);

  const { data: recommendations, isLoading } = useQuery<StudyRecommendation[]>({
    queryKey: ["/api/recommendations"],
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      setGenerating(true);
      return apiRequest("POST", "/api/recommendations/generate");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recommendations"] });
      toast({ title: "New recommendations generated!" });
      setGenerating(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to generate recommendations", variant: "destructive" });
      setGenerating(false);
    },
  });

  const dismissMutation = useMutation({
    mutationFn: (id: number) => apiRequest("PATCH", `/api/recommendations/${id}/dismiss`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recommendations"] });
    },
  });

  const activeRecs = recommendations?.filter((r) => !r.dismissed) || [];

  if (isLoading) {
    return <PageSkeleton layout="grid" count={4} columns="grid-cols-1 md:grid-cols-2" itemHeight="h-40" />;
  }

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title="AI Study Recommendations"
        subtitle="Personalized tips powered by AI to boost your learning."
        data-testid="text-ai-title"
        action={
          <Button
            onClick={() => generateMutation.mutate()}
            disabled={generating || generateMutation.isPending}
            className="gap-2"
            data-testid="button-generate-recommendations"
          >
            {generating ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {generating ? "Generating..." : "Generate New"}
          </Button>
        }
      />

      {activeRecs.length === 0 ? (
        <EmptyState
          icon={Brain}
          title="No recommendations yet"
          description='Click "Generate New" to get personalized AI study recommendations based on your tasks and progress.'
          action={
            <Button
              onClick={() => generateMutation.mutate()}
              disabled={generating}
              className="gap-2"
              data-testid="button-generate-first"
            >
              <Sparkles className="w-4 h-4" />
              Generate Recommendations
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeRecs.map((rec) => {
            const IconComponent = typeIcons[rec.type] || Brain;
            const colorClass = typeColors[rec.type] || "bg-primary/10 text-primary";
            return (
              <Card key={rec.id} className="hover-elevate" data-testid={`card-recommendation-${rec.id}`}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-start gap-3">
                      <div className={`flex items-center justify-center w-9 h-9 rounded-md flex-shrink-0 ${colorClass}`}>
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold">{rec.title}</h3>
                        {rec.subject && (
                          <Badge variant="outline" className="mt-1 text-xs">{rec.subject}</Badge>
                        )}
                      </div>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => dismissMutation.mutate(rec.id)}
                      data-testid={`button-dismiss-${rec.id}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{rec.description}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <PriorityBadge priority={rec.priority} showLabel />
                    <span className="text-xs text-muted-foreground">
                      {formatShortDate(rec.createdAt)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
