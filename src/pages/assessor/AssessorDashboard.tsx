import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  Search,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useApp } from '@/context/AppContext';
import { StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AssessmentStatusBadge } from '@/components/common/StatusBadge';
import { calculateAssessmentPercentage, formatDate } from '@/utils/helpers';

const MONTHLY_ASSESSMENTS = [
  { month: 'Sep', completed: 8, pending: 2 },
  { month: 'Oct', completed: 11, pending: 3 },
  { month: 'Nov', completed: 14, pending: 2 },
  { month: 'Dec', completed: 12, pending: 4 },
  { month: 'Jan', completed: 16, pending: 3 },
  { month: 'Feb', completed: 13, pending: 5 },
];

const PIE_COLORS = ['#142B4A', '#2563EB', '#0D9488', '#D97706', '#64748B'];

export const AssessorDashboard: React.FC = () => {
  const { state } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const totalCandidates = state.workers.length;
  const pendingAssessments = state.assessments.filter((a) => a.status !== 'Verified').length;
  const completedAssessments = state.assessments.filter((a) => a.status === 'Verified').length;
  const awaitingApproval = state.assessments.filter(
    (a) => a.recommendationStatus === 'Awaiting Admin Approval'
  ).length;

  // Trade-wise candidate distribution from state
  const tradeCounts = state.workers.reduce<Record<string, number>>((acc, w) => {
    acc[w.experience.primaryTrade] = (acc[w.experience.primaryTrade] || 0) + 1;
    return acc;
  }, {});
  const tradeData = Object.entries(tradeCounts).map(([trade, count]) => ({ trade, count }));

  const outcomeData = [
    { name: 'Competent / Pass (≥70%)', value: 18 },
    { name: 'Needs Improvement (<70%)', value: 4 },
    { name: 'In Evaluation', value: pendingAssessments + 2 },
  ];

  const filteredAssessments = state.assessments.filter(
    (a) =>
      a.workerName.toLowerCase().includes(search.toLowerCase()) ||
      a.trade.toLowerCase().includes(search.toLowerCase()) ||
      a.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout
      title="Assessor Dashboard"
      subtitle="Manage assigned candidates, verify evidence, and conduct standardised 0–4 practical evaluations"
    >
      <div className="space-y-6">
        {/* Metrics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Assigned Candidates"
            value={totalCandidates}
            sublabel="Across active trades in queue"
            icon={<Users className="h-5 w-5" />}
            accent="navy"
            onClick={() => navigate('/assessor/candidates')}
          />
          <StatCard
            label="Pending Assessments"
            value={pendingAssessments}
            sublabel="Scheduled or under evaluation"
            icon={<Clock className="h-5 w-5" />}
            accent="amber"
            onClick={() => navigate('/assessor/queue')}
          />
          <StatCard
            label="Completed Assessments"
            value={completedAssessments}
            sublabel="Verified practical evaluations"
            icon={<CheckCircle2 className="h-5 w-5" />}
            accent="emerald"
            onClick={() => navigate('/assessor/reports')}
          />
          <StatCard
            label="Reports Awaiting Approval"
            value={awaitingApproval}
            sublabel="Submitted to Administrator"
            icon={<FileCheck2 className="h-5 w-5" />}
            accent="royal"
            onClick={() => navigate('/assessor/reports')}
          />
        </div>

        {/* Charts Row */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Assessments per Month</CardTitle>
              <CardDescription>Completed vs. pending evaluations (Demo trend)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MONTHLY_ASSESSMENTS} margin={{ top: 5, right: 10, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="completed" name="Completed" fill="#142B4A" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="pending" name="Pending" fill="#0D9488" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Trade-wise Candidate Distribution</CardTitle>
              <CardDescription>Current candidate pool by trade</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={tradeData} layout="vertical" margin={{ top: 5, right: 16, left: 20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                    <YAxis dataKey="trade" type="category" width={90} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Candidates" fill="#2563EB" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>Pass / Needs Improvement</CardTitle>
              <CardDescription>Evaluation outcome split</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={outcomeData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={38}
                      outerRadius={66}
                      paddingAngle={3}
                    >
                      {outcomeData.map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1 text-[11px]">
                {outcomeData.map((o, i) => (
                  <div key={o.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: PIE_COLORS[i] }} />
                      {o.name}
                    </span>
                    <span className="font-bold text-[#142B4A]">{o.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Candidates Table */}
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Recent Candidates &amp; Evaluation Queue</CardTitle>
              <CardDescription>Select a candidate to verify evidence and enter practical evaluation scores</CardDescription>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search candidate or trade..."
                className="pl-9"
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3">Candidate</th>
                    <th className="px-4 py-3">Trade</th>
                    <th className="px-4 py-3">Scheduled Date</th>
                    <th className="px-4 py-3">Progress</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAssessments.map((asmt) => {
                    const scored = asmt.tasks.filter((t) => t.score !== null).length;
                    const pct = calculateAssessmentPercentage(asmt.tasks.map((t) => t.score));
                    return (
                      <tr key={asmt.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5">
                          <p className="font-bold text-[#142B4A]">{asmt.workerName}</p>
                          <p className="text-xs text-slate-500">{asmt.assessmentCenter}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant="navy">{asmt.trade}</Badge>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">{formatDate(asmt.scheduledDate)}</td>
                        <td className="px-4 py-3.5 text-xs">
                          <span className="font-semibold text-[#142B4A]">
                            {scored}/{asmt.tasks.length} tasks
                          </span>
                          {scored > 0 && <span className="ml-1.5 text-slate-500">({pct}%)</span>}
                        </td>
                        <td className="px-4 py-3.5">
                          <AssessmentStatusBadge status={asmt.status} />
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <Button
                            size="sm"
                            variant={asmt.status === 'Verified' ? 'outline' : 'secondary'}
                            onClick={() => navigate(`/assessor/evaluate/${asmt.id}`)}
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            {asmt.status === 'Verified' ? 'Review' : 'Evaluate'}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};
