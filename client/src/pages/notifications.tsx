import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Bell, Check, CheckCheck, Info, AlertTriangle, Calendar } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { PageSkeleton } from "@/components/loading-skeleton";
import { formatDateWithTime } from "@/lib/format";
import type { Notification } from "@shared/schema";

const typeIcons: Record<string, typeof Info> = {
  info: Info,
  warning: AlertTriangle,
  deadline: Calendar,
  achievement: Check,
};

export default function NotificationsPage() {
  const { toast } = useToast();

  const { data: notifications, isLoading } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
  });

  const markReadMutation = useMutation({
    mutationFn: (id: number) => apiRequest("PATCH", `/api/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => apiRequest("PATCH", "/api/notifications/read-all"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      toast({ title: "All notifications marked as read" });
    },
  });

  const unreadCount = notifications?.filter((n) => !n.read).length || 0;

  if (isLoading) {
    return <PageSkeleton layout="list" count={4} itemHeight="h-20" />;
  }

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? "s" : ""}` : "All caught up!"}
        data-testid="text-notifications-title"
        action={unreadCount > 0 ? (
          <Button
            variant="outline"
            onClick={() => markAllReadMutation.mutate()}
            className="gap-2"
            data-testid="button-mark-all-read"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All Read
          </Button>
        ) : undefined}
      />

      {(!notifications || notifications.length === 0) ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="You're all caught up! Notifications about tasks, deadlines, and study tips will appear here."
        />
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => {
            const IconComponent = typeIcons[notif.type] || Info;
            return (
              <Card
                key={notif.id}
                className={`hover-elevate ${!notif.read ? "border-l-2 border-l-primary" : ""}`}
                data-testid={`card-notification-${notif.id}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`flex items-center justify-center w-9 h-9 rounded-md flex-shrink-0 ${
                      notif.type === "warning" ? "bg-chart-5/10" : "bg-primary/10"
                    }`}>
                      <IconComponent className={`w-4 h-4 ${notif.type === "warning" ? "text-chart-5" : "text-primary"}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-sm font-medium">{notif.title}</h3>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-xs text-muted-foreground">
                            {formatDateWithTime(notif.createdAt)}
                          </span>
                          {!notif.read && (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => markReadMutation.mutate(notif.id)}
                              data-testid={`button-mark-read-${notif.id}`}
                            >
                              <Check className="w-3.5 h-3.5" />
                            </Button>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{notif.message}</p>
                    </div>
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
