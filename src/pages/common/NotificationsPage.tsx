import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/common/EmptyState';
import { cn } from '@/utils/helpers';

export const NotificationsPage: React.FC = () => {
  const { state, markNotificationRead, markAllNotificationsRead } = useApp();
  const navigate = useNavigate();
  const user = state.currentUser;
  if (!user) return null;

  const list = state.notifications.filter((n) => n.userId === user.id || user.role === 'admin');

  return (
    <DashboardLayout title="Notifications" subtitle="Assessment updates, evidence requests, and platform alerts">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-[#2563EB]" />
            All Notifications ({list.length})
          </CardTitle>
          <Button variant="outline" size="sm" onClick={() => markAllNotificationsRead(user.id)}>
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {list.length === 0 ? (
            <EmptyState title="No notifications yet" description="Updates on assessments and evidence reviews will appear here." />
          ) : (
            list.map((n) => (
              <div
                key={n.id}
                onClick={() => {
                  markNotificationRead(n.id);
                  if (n.link) navigate(n.link);
                }}
                className={cn(
                  'cursor-pointer rounded-xl border p-4 transition-colors',
                  n.read ? 'border-slate-200 bg-white' : 'border-blue-200 bg-blue-50/50'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#142B4A]">{n.title}</p>
                  <div className="flex items-center gap-2">
                    {!n.read && <Badge variant="royal">New</Badge>}
                    <span className="text-xs text-slate-400">{n.timestamp}</span>
                  </div>
                </div>
                <p className="mt-1 text-xs text-slate-600">{n.message}</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
};
