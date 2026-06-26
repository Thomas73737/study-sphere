import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Shield, Users, CheckSquare, Timer, BarChart3 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { StatCard } from "@/components/stat-card";
import { PieChartWithLegend } from "@/components/pie-chart-with-legend";
import { PageSkeleton } from "@/components/loading-skeleton";
import { chartTooltipStyle } from "@/lib/chart-styles";
import type { User } from "@shared/models/auth";

interface AdminStats {
  totalUsers: number;
  totalTasks: number;
  completedTasks: number;
  totalSessions: number;
  totalStudyMinutes: number;
  userActivity: { email: string; taskCount: number; sessionCount: number }[];
}

export default function AdminPage() {
  const { toast } = useToast();

  const { data: stats, isLoading: statsLoading } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
  });

  const { data: users, isLoading: usersLoading } = useQuery<(User & { role: string })[]>({
    queryKey: ["/api/admin/users"],
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      apiRequest("PATCH", `/api/admin/users/${userId}/role`, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "User role updated" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update role", variant: "destructive" });
    },
  });

  const isLoading = statsLoading || usersLoading;

  if (isLoading) {
    return <PageSkeleton layout="grid" count={4} />;
  }

  const taskDistribution = [
    { name: "Completed", value: stats?.completedTasks || 0, color: "hsl(var(--chart-2))" },
    { name: "Active", value: (stats?.totalTasks || 0) - (stats?.completedTasks || 0), color: "hsl(var(--chart-1))" },
  ].filter(d => d.value > 0);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10">
          <Shield className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-admin-title">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-0.5">Platform analytics and user management</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={stats?.totalUsers || 0} icon={Users} data-testid="card-admin-users" />
        <StatCard label="Total Tasks" value={stats?.totalTasks || 0} icon={CheckSquare} iconColorClass="bg-chart-2/10 text-chart-2" data-testid="card-admin-tasks" />
        <StatCard label="Study Sessions" value={stats?.totalSessions || 0} icon={Timer} iconColorClass="bg-chart-4/10 text-chart-4" data-testid="card-admin-sessions" />
        <StatCard label="Total Study Time" value={<>{Math.floor((stats?.totalStudyMinutes || 0) / 60)}h</>} icon={BarChart3} iconColorClass="bg-chart-5/10 text-chart-5" data-testid="card-admin-study-time" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card data-testid="card-admin-task-dist">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Task Completion</CardTitle>
          </CardHeader>
          <CardContent>
            <PieChartWithLegend data={taskDistribution} />
          </CardContent>
        </Card>

        <Card data-testid="card-admin-user-activity">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">User Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {stats?.userActivity && stats.userActivity.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={stats.userActivity.slice(0, 5)}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="email" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                  <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} allowDecimals={false} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Bar dataKey="taskCount" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} name="Tasks" />
                  <Bar dataKey="sessionCount" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} name="Sessions" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">No user activity</div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-admin-user-list">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">User Management</CardTitle>
        </CardHeader>
        <CardContent>
          {users && users.length > 0 ? (
            <div className="space-y-3">
              {users.map((u) => {
                const initials = `${(u.firstName || "")[0] || ""}${(u.lastName || "")[0] || ""}`.toUpperCase() || "U";
                return (
                  <div key={u.id} className="flex items-center gap-3 p-3 rounded-md hover-elevate" data-testid={`row-user-${u.id}`}>
                    <Avatar className="w-9 h-9">
                      <AvatarImage src={u.profileImageUrl || undefined} />
                      <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {u.firstName || "Unknown"} {u.lastName || ""}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{u.email || "No email"}</p>
                    </div>
                    <Select
                      defaultValue={u.role || "student"}
                      onValueChange={(role) => updateRoleMutation.mutate({ userId: u.id, role })}
                    >
                      <SelectTrigger className="w-28" data-testid={`select-role-${u.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="student">Student</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm">No users found</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
