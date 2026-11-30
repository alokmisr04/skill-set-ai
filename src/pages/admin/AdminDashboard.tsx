import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  TrendingUp,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useApp } from '@/context/AppContext';
import { StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AssessmentStatusBadge } from '@/components/common/StatusBadge';
import { calculateAssessmentPercentage } from '@/utils/helpers';

const PLATFORM_THROUGHPUT = [
  { week: 'W1', registrations: 22, aiMapped: 19, verified: 12 },
  { week: 'W2', registrations: 28, aiMapped: 25, verified: 16 },
  { week: 'W3', registrations: 35, aiMapped: 31, verified: 22 },
  { week: 'W4', registrations: 44, aiMapped: 39, verified: 29 },
  { week: 'W5', registrations: 51, aiMapped: 46, verified: 34 },
];

export const AdminDashboard: React.FC = () => {
  const { state, approveAssessmentReport } = useApp();
  const navigate = useNavigate();

  const pendingApprovals = state.assessments.filter(
    (a) => a.recommendationStatus === 'Awaiting Admin Approval'
  );
  const tradeChart = state.trades.map((t) => ({
    name: t.name.length > 10 ? `${t.name.slice(0, 9)}.` : t.name,
    candidates: t.candidatesCount,
  }));

  return (
    <DashboardLayout
      title="Administrator Overview"
      subtitle="Monitor platform-wide RPL activity, assessor performance, qualification packs, and final approvals"
    >
      <div className="space-y-6">
        {/* KPI Row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Registered Workers"
            value={state.workers.length}
            sublabel={`${state.workers.filter((w) => w.account.status === 'Active').length} active accounts`}
            icon={<Users className="h-5 w-5" />}
            accent="navy"
            onClick={() => navigate('/admin/workers')}
          />
          <StatCard
            label="Accredited Assessors"
            value={state.assessors.length}
            sublabel="Active across 3 regional hubs"
            icon={<UserCheck className="h-5 w-5" />}
            accent="teal"
            onClick={() => navigate('/admin/assessors')}
          />
          <StatCard
            label="Supported Trades"
            value={state.trades.filter((t) => t.active).length}
            sublabel={`${state.qualificationPacks.length} demo qualification packs`}
            icon={<Wrench className="h-5 w-5" />}
            accent="royal"
            onClick={() => navigate('/admin/trades')}
          />
          <StatCard
            label="Pending Report Approvals"
            value={pendingApprovals.length}
            sublabel="Awaiting final admin sign-off"
            icon={<FileCheck2 className="h-5 w-5" />}
            accent="amber"
            onClick={() => navigate('/admin/reports')}
          />
        </div>

        {/* Analytics Charts */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#2563EB]" />
                Platform RPL Funnel Throughput (Demo Trend)
              </CardTitle>
              <CardDescription>Weekly registrations, AI mappings, and verified evaluations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={PLATFORM_THROUGHPUT} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="registrations" name="Registrations" stroke="#142B4A" fill="#142B4A" fillOpacity={0.12} />
                    <Area type="monotone" dataKey="aiMapped" name="AI Mapped" stroke="#2563EB" fill="#2563EB" fillOpacity={0.15} />
                    <Area type="monotone" dataKey="verified" name="Verified" stroke="#0D9488" fill="#0D9488" fillOpacity={0.22} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Trade Demand Overview (Demo Scale)</CardTitle>
              <CardDescription>Candidate volume across supported trades</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={tradeChart} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="candidates" name="Candidates" fill="#0D9488" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pending Approvals + Platform Activity */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Reports Awaiting Administrator Approval</CardTitle>
                <CardDescription>Review assessor-submitted evaluations and issue recommendations</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={() => navigate('/admin/reports')}>
                View All Reports
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {pendingApprovals.length === 0 ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-xs text-emerald-900">
                  All submitted evaluation reports have been processed.
                </div>
              ) : (
                pendingApprovals.map((asmt) => {
                  const pct = calculateAssessmentPercentage(asmt.tasks.map((t) => t.score));
                  return (
                    <div
                      key={asmt.id}
                      className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-[#142B4A]">{asmt.workerName}</p>
                          <Badge variant="navy">{asmt.trade}</Badge>
                          <Badge variant="teal">{pct}% Score</Badge>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          Assessor: {asmt.assessorName} • Remarks: {asmt.overallRemarks}
                        </p>
                      </div>
                      <Button size="sm" variant="accent" onClick={() => approveAssessmentReport(asmt.id)}>
                        <CheckCircle2 className="h-4 w-4" />
                        Approve Recommendation
                      </Button>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#2563EB]" />
                Recent Platform Activity
              </CardTitle>
              <CardDescription>Live audit log across workers and assessors</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              {state.assessments.slice(0, 4).map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <div className="min-w-0 pr-2">
                    <p className="font-bold text-[#142B4A] truncate">{a.workerName} ({a.trade})</p>
                    <p className="text-slate-500 truncate">{a.history[0]?.event ?? 'Assessment updated'}</p>
                  </div>
                  <AssessmentStatusBadge status={a.status} />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};
