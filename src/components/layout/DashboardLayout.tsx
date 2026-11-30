import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  CloudOff,
  FileSpreadsheet,
  FileText,
  FolderUp,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
  Users,
  Wifi,
  WifiOff,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { UserRole } from '@/types';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/progress-modal';
import { SkillSetAssistant } from '@/components/ai/SkillSetAssistant';
import { cn, formatDate } from '@/utils/helpers';

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  worker: [
    { label: 'Dashboard', to: '/worker/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: 'My Profile', to: '/worker/profile', icon: <User className="h-4 w-4" /> },
    { label: 'Declare Experience', to: '/worker/experience', icon: <Briefcase className="h-4 w-4" /> },
    { label: 'AI Skill Mapping', to: '/worker/ai-mapping', icon: <Sparkles className="h-4 w-4" /> },
    { label: 'My Assessments', to: '/worker/assessment', icon: <ClipboardCheck className="h-4 w-4" /> },
    { label: 'Upload Evidence', to: '/worker/evidence', icon: <FolderUp className="h-4 w-4" /> },
    { label: 'Competency Report', to: '/worker/report', icon: <FileText className="h-4 w-4" /> },
    { label: 'Notifications', to: '/worker/notifications', icon: <Bell className="h-4 w-4" /> },
    { label: 'Settings', to: '/worker/settings', icon: <Settings className="h-4 w-4" /> },
  ],
  assessor: [
    { label: 'Dashboard', to: '/assessor/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: 'Assigned Candidates', to: '/assessor/candidates', icon: <Users className="h-4 w-4" /> },
    { label: 'Assessment Queue', to: '/assessor/queue', icon: <ClipboardCheck className="h-4 w-4" /> },
    { label: 'Skill Verification', to: '/assessor/verification', icon: <ShieldCheck className="h-4 w-4" /> },
    { label: 'Practical Evaluation', to: '/assessor/evaluate/asmt-ramesh-01', icon: <UserCheck className="h-4 w-4" /> },
    { label: 'Review Evidence', to: '/assessor/evidence', icon: <FolderUp className="h-4 w-4" /> },
    { label: 'Assessment Reports', to: '/assessor/reports', icon: <FileText className="h-4 w-4" /> },
    { label: 'Schedule', to: '/assessor/schedule', icon: <Calendar className="h-4 w-4" /> },
    { label: 'Settings', to: '/assessor/settings', icon: <Settings className="h-4 w-4" /> },
  ],
  admin: [
    { label: 'Overview', to: '/admin/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: 'Workers', to: '/admin/workers', icon: <Users className="h-4 w-4" /> },
    { label: 'Assessors', to: '/admin/assessors', icon: <UserCheck className="h-4 w-4" /> },
    { label: 'Trades', to: '/admin/trades', icon: <Wrench className="h-4 w-4" /> },
    { label: 'Qualification Packs', to: '/admin/qualifications', icon: <BookOpen className="h-4 w-4" /> },
    { label: 'Assessments', to: '/admin/assessments', icon: <ClipboardCheck className="h-4 w-4" /> },
    { label: 'Reports', to: '/admin/reports', icon: <FileSpreadsheet className="h-4 w-4" /> },
    { label: 'Analytics', to: '/admin/analytics', icon: <BarChart3 className="h-4 w-4" /> },
    { label: 'System Settings', to: '/admin/settings', icon: <Settings className="h-4 w-4" /> },
  ],
};

export const DashboardLayout: React.FC<{
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ title, subtitle, children }) => {
  const {
    state,
    logout,
    toggleOfflineMode,
    flushLocalSyncQueue,
    setAiAssistantOpen,
    markNotificationRead,
  } = useApp();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const user = state.currentUser;
  if (!user) return null;

  const navItems = ROLE_NAV[user.role];
  const userNotifs = state.notifications.filter((n) => n.userId === user.id || user.role === 'admin');
  const unreadCount = userNotifs.filter((n) => !n.read).length;

  const connectivityStatus = state.offlineMode
    ? 'Offline'
    : state.syncQueue.length > 0
    ? 'Sync Pending'
    : 'Online';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="no-print fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'no-print fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#142B4A] text-white transition-transform duration-200 lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <Link to="/" className="flex items-center">
            <BrandLogo light />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-300 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 py-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0D9488] text-xs font-bold text-white">
              {user.avatarInitials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{user.fullName}</p>
              <p className="text-[11px] uppercase tracking-wider text-teal-300 font-semibold">
                {user.role === 'worker'
                  ? 'Worker / Candidate'
                  : user.role === 'assessor'
                  ? 'Assessor / Evaluator'
                  : 'Administrator'}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 scrollbar-thin">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                )
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3 space-y-2">
          <button
            type="button"
            onClick={() => setAiAssistantOpen(true)}
            className="flex w-full items-center gap-2.5 rounded-lg bg-[#0D9488]/20 border border-[#0D9488]/40 px-3 py-2 text-xs font-semibold text-teal-200 hover:bg-[#0D9488]/30 transition-colors"
          >
            <Bot className="h-4 w-4 text-teal-300" />
            <span>SkillSet AI Assistant</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:bg-red-500/20 hover:text-red-200 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main content column */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base sm:text-lg font-bold text-[#142B4A]">{title}</h1>
              {subtitle && <p className="hidden sm:block truncate text-xs text-slate-500">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Connectivity Indicator */}
            <button
              type="button"
              onClick={() => setSyncModalOpen(true)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors',
                connectivityStatus === 'Online' && 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
                connectivityStatus === 'Offline' && 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100',
                connectivityStatus === 'Sync Pending' && 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
              )}
              title="Open Offline & Synchronization Status Panel"
            >
              {connectivityStatus === 'Online' && <Wifi className="h-3.5 w-3.5" />}
              {connectivityStatus === 'Offline' && <WifiOff className="h-3.5 w-3.5" />}
              {connectivityStatus === 'Sync Pending' && <RefreshCw className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{connectivityStatus}</span>
              {state.syncQueue.length > 0 && (
                <span className="rounded-full bg-amber-600 px-1.5 text-[10px] text-white">
                  {state.syncQueue.length}
                </span>
              )}
            </button>

            {/* AI Assistant Quick Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAiAssistantOpen(true)}
              className="hidden md:inline-flex border-teal-200 bg-teal-50/70 text-[#0D9488] hover:bg-teal-100"
            >
              <Bot className="h-4 w-4" />
              <span>AI Assistant</span>
            </Button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#2563EB] text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-xl z-50">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wide text-[#142B4A]">
                      Notifications ({unreadCount} unread)
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-slate-400 hover:text-slate-700"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-64 space-y-2 overflow-y-auto">
                    {userNotifs.slice(0, 5).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          if (n.link) navigate(n.link);
                        }}
                        className={cn(
                          'cursor-pointer rounded-lg border p-2.5 text-xs transition-colors',
                          n.read ? 'border-slate-100 bg-white' : 'border-blue-100 bg-blue-50/50'
                        )}
                      >
                        <p className="font-semibold text-[#142B4A]">{n.title}</p>
                        <p className="mt-0.5 text-slate-600 line-clamp-2">{n.message}</p>
                        <p className="mt-1 text-[10px] text-slate-400">{n.timestamp}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="hidden sm:flex items-center gap-2 border-l border-slate-200 pl-3">
              <div className="text-right">
                <p className="text-xs font-semibold text-[#142B4A]">{user.fullName}</p>
                <p className="text-[10px] text-slate-500">{user.district}, {user.state}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Offline Banner if offline */}
        {state.offlineMode && (
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 sm:px-6">
            <div className="flex items-center gap-2">
              <CloudOff className="h-4 w-4 text-amber-700" />
              <span>
                <strong>Simulated Offline Mode Active:</strong> Forms, evidence drafts, and evaluations are saved locally in browser storage.
              </span>
            </div>
            <button
              type="button"
              onClick={() => toggleOfflineMode(false)}
              className="font-semibold text-[#142B4A] underline"
            >
              Restore Online Mode
            </button>
          </div>
        )}

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>

      {/* Synchronization Status Modal */}
      <Modal
        open={syncModalOpen}
        onClose={() => setSyncModalOpen(false)}
        title="Offline & Local Persistence Status"
        description="Frontend offline-ready demonstration using LocalStorage and PWA cache."
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-lg',
                  state.offlineMode ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                )}
              >
                {state.offlineMode ? <WifiOff className="h-5 w-5" /> : <Wifi className="h-5 w-5" />}
              </div>
              <div>
                <p className="text-sm font-bold text-[#142B4A]">
                  Current State: {connectivityStatus}
                </p>
                <p className="text-xs text-slate-500">
                  Last local save: {state.lastLocalSaveAt ? formatDate(state.lastLocalSaveAt) : 'Active session'}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant={state.offlineMode ? 'accent' : 'outline'}
              onClick={() => toggleOfflineMode()}
            >
              {state.offlineMode ? 'Go Online' : 'Simulate Offline'}
            </Button>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Staged Local Changes ({state.syncQueue.length})
              </h4>
              {state.syncQueue.length > 0 && (
                <Button size="sm" variant="secondary" onClick={flushLocalSyncQueue}>
                  <RefreshCw className="h-3.5 w-3.5" />
                  Process Local Queue
                </Button>
              )}
            </div>
            {state.syncQueue.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>All changes are saved in local browser storage with no pending offline queue items.</span>
              </div>
            ) : (
              <div className="max-h-48 space-y-2 overflow-y-auto">
                {state.syncQueue.map((item) => (
                  <div key={item.id} className="rounded-lg border border-amber-200 bg-amber-50/50 p-2.5 text-xs">
                    <div className="flex items-center justify-between font-semibold text-[#142B4A]">
                      <span>{item.action}</span>
                      <Badge variant="warning">Staged Locally</Badge>
                    </div>
                    <p className="mt-1 text-slate-600">{item.payloadSummary}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
            <strong>Architecture Note:</strong> This frontend prototype persists drafts and offline queues locally in{' '}
            <code>LocalStorage</code>. No remote backend server synchronization is performed until connected to the FastAPI backend.
          </div>
        </div>
      </Modal>

      <SkillSetAssistant />
    </div>
  );
};
