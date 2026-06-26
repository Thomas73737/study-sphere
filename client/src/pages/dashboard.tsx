import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckSquare, Timer, TrendingUp, Calendar, Target } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { StatCard } from "@/components/stat-card";
import { PieChartWithLegend } from "@/components/pie-chart-with-legend";
import { PriorityBadge } from "@/components/priority-badge";
import { PageSkeleton } from "@/components/loading-skeleton";
import { formatShortDate } from "@/lib/format";
import { chartTooltipStyle } from "@/lib/chart-styles";
import type { Task, PomodoroSession } from "@shared/schema";

export default function DashboardPage() {
  const { user } = useAuth();

  const { data: tasks, isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const { data: sessions, isLoading: sessionsLoading } = useQuery<PomodoroSession[]>({
    queryKey: ["/api/pomodoro"],
  });

  const isLoading = tasksLoading || sessionsLoading;

  const totalTasks = tasks?.length || 0;
  const completedTasks = tasks?.filter((t) => t.status === "completed").length || 0;
  const pendingTasks = tasks?.filter((t) => t.status === "pending").length || 0;
  const inProgressTasks = tasks?.filter((t) => t.status === "in_progress").length || 0;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const totalStudyMinutes = sessions?.reduce((sum, s) => sum + (s.completed ? s.duration : 0), 0) || 0;
  const totalSessions = sessions?.filter((s) => s.completed).length || 0;

  const upcomingTasks = tasks
    ?.filter((t) => t.status !== "completed" && t.dueDate)
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 5) || [];

  const statusData = [
    { name: "Completed", value: completedTasks, color: "hsl(var(--chart-2))" },
    { name: "In Progress", value: inProgressTasks, color: "hsl(var(--chart-1))" },
    { name: "Pending", value: pendingTasks, color: "hsl(var(--chart-4))" },
  ].filter(d => d.value > 0);

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dayStr = date.toLocaleDateString("en-US", { weekday: "short" });
    const dateStr = date.toISOString().split("T")[0];
    const dayCompleted = tasks?.filter((t) => t.completedAt && t.completedAt.toString().startsWith(dateStr)).length || 0;
    const dayMinutes = sessions?.filter((s) => s.completed && s.startedAt.toString().startsWith(dateStr)).reduce((sum, s) => sum + s.duration, 0) || 0;
    return { day: dayStr, tasks: dayCompleted, minutes: dayMinutes };
  });

  const priorityData = [
    { name: "High", count: tasks?.filter((t) => t.priority === "high" && t.status !== "completed").length || 0 },
    { name: "Medium", count: tasks?.filter((t) => t.priority === "medium" && t.status !== "completed").length || 0 },
    { name: "Low", count: tasks?.filter((t) => t.priority === "low" && t.status !== "completed").length || 0 },
  ];

  if (isLoading) {
    return <PageSkeleton layout="grid" count={4} itemHeight="h-32" />;
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-welcome">
          Welcome back, {user?.firstName || "Student"}
        </h1>
        <p className="text-muted-foreground mt-1">Here's your study overview for today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Tasks"
          value={totalTasks}
          icon={CheckSquare}
          data-testid="card-total-tasks"
          footer={
            <div className="mt-3">
              <Progress value={completionRate} className="h-1.5" />
              <p className="text-xs text-muted-foreground mt-1.5">{completionRate}% completed</p>
            </div>
          }
        />
        <StatCard
          label="Study Time"
          value={<>{Math.floor(totalStudyMinutes / 60)}h {totalStudyMinutes % 60}m</>}
          icon={Timer}
          iconColorClass="bg-chart-2/10 text-chart-2"
          data-testid="card-study-time"
          footer={<p className="text-xs text-muted-foreground mt-3">{totalSessions} sessions completed</p>}
        />
        <StatCard
          label="Completion Rate"
          value={<>{completionRate}%</>}
          icon={TrendingUp}
          iconColorClass="bg-chart-4/10 text-chart-4"
          data-testid="card-completion-rate"
          footer={<p className="text-xs text-muted-foreground mt-3">{completedTasks} of {totalTasks} tasks done</p>}
        />
        <StatCard
          label="Active Tasks"
          value={inProgressTasks + pendingTasks}
          icon={Target}
          iconColorClass="bg-chart-5/10 text-chart-5"
          data-testid="card-focus-score"
          footer={<p className="text-xs text-muted-foreground mt-3">{inProgressTasks} in progress</p>}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card data-testid="card-weekly-activity">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            <CardTitle className="text-base">Weekly Activity</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={last7Days}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="day" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                <YAxis className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Area type="monotone" dataKey="minutes" stroke="hsl(var(--chart-1))" fill="hsl(var(--chart-1))" fillOpacity={0.15} name="Study (min)" />
                <Area type="monotone" dataKey="tasks" stroke="hsl(var(--chart-2))" fill="hsl(var(--chart-2))" fillOpacity={0.15} name="Tasks Done" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card data-testid="card-task-status">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            <CardTitle className="text-base">Task Distribution</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <PieChartWithLegend data={statusData} emptyMessage="No tasks yet. Create your first task!" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card data-testid="card-priority-breakdown">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            <CardTitle className="text-base">Priority Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={priorityData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="name" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} allowDecimals={false} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Bar dataKey="count" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} name="Tasks" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card data-testid="card-upcoming">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            <CardTitle className="text-base">Upcoming Deadlines</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {upcomingTasks.length > 0 ? (
              <div className="space-y-3">
                {upcomingTasks.map((task) => (
                  <div key={task.id} className="flex items-center gap-3 p-2 rounded-md hover-elevate">
                    <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10">
                      <Calendar className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{task.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {task.dueDate ? formatShortDate(task.dueDate) : "No date"}
                      </p>
                    </div>
                    <PriorityBadge priority={task.priority} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">
                No upcoming deadlines
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
