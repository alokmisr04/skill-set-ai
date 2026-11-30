import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  BookOpen,
  CheckCircle2,
  Eye,
  Plus,
  Search,
  ShieldAlert,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import {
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/progress-modal';
import { AssessmentStatusBadge } from '@/components/common/StatusBadge';
import { calculateAssessmentPercentage, formatDate } from '@/utils/helpers';
import { TradeName, WorkerProfile } from '@/types';
import { SUPPORTED_TRADES } from '@/data/mockQualifications';

const PAGE_SIZE = 5;

export const AdminSectionPage: React.FC<{
  section: 'workers' | 'assessors' | 'trades' | 'qualifications' | 'assessments' | 'reports' | 'analytics';
}> = ({ section }) => {
  const {
    state,
    toggleUserStatus,
    assignAssessorToWorker,
    addOrUpdateTrade,
    addQualificationPack,
    approveAssessmentReport,
  } = useApp();

  const [search, setSearch] = useState('');
  const [tradeFilter, setTradeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);

  const [selectedWorker, setSelectedWorker] = useState<WorkerProfile | null>(null);
  const [addQpOpen, setAddQpOpen] = useState(false);
  const [qpForm, setQpForm] = useState({
    demoCode: 'DEMO-QP-NEW-01',
    title: '',
    trade: 'Electrician' as TradeName,
    nsqfLevel: 'NSQF Level 4 (Demo Ref)',
    minExperienceYears: 3,
    compName: '',
    compCriteria: '',
  });

  const filteredWorkers = useMemo(() => {
    return state.workers
      .filter((w) => {
        const matchesSearch =
          w.account.fullName.toLowerCase().includes(search.toLowerCase()) ||
          w.account.district.toLowerCase().includes(search.toLowerCase()) ||
          w.account.email.toLowerCase().includes(search.toLowerCase());
        const matchesTrade = tradeFilter === 'All' || w.experience.primaryTrade === tradeFilter;
        const matchesStatus = statusFilter === 'All' || w.assessmentStatus === statusFilter;
        return matchesSearch && matchesTrade && matchesStatus;
      })
      .sort((a, b) =>
        sortAsc
          ? a.account.fullName.localeCompare(b.account.fullName)
          : b.account.fullName.localeCompare(a.account.fullName)
      );
  }, [state.workers, search, tradeFilter, statusFilter, sortAsc]);

  // WORKERS TABLE
  if (section === 'workers') {
    const filtered = filteredWorkers;

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    return (
      <DashboardLayout title="Manage Workers" subtitle="Search, filter, assign assessors, and review candidate RPL accounts">
        <Card>
          <CardHeader className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#2563EB]" />
                Registered Workers ({filtered.length})
              </CardTitle>
              <div className="flex flex-wrap gap-2">
                <div className="relative w-56">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search name, district..."
                    className="pl-9"
                  />
                </div>
                <Select
                  value={tradeFilter}
                  onChange={(e) => {
                    setTradeFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-40"
                >
                  <option value="All">All Trades</option>
                  {SUPPORTED_TRADES.map((t) => (
                    <option key={t.id} value={t.name}>{t.name}</option>
                  ))}
                </Select>
                <Select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-44"
                >
                  <option value="All">All Statuses</option>
                  <option value="Not Started">Not Started</option>
                  <option value="Profile Submitted">Profile Submitted</option>
                  <option value="AI Mapping Completed">AI Mapping Completed</option>
                  <option value="Assessment Scheduled">Assessment Scheduled</option>
                  <option value="Under Evaluation">Under Evaluation</option>
                  <option value="Verified">Verified</option>
                </Select>
                <Button variant="outline" size="sm" onClick={() => setSortAsc((s) => !s)}>
                  <ArrowUpDown className="h-3.5 w-3.5" />
                  Sort {sortAsc ? 'A-Z' : 'Z-A'}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500">
                    <th className="px-4 py-3">Worker</th>
                    <th className="px-4 py-3">Trade &amp; Exp</th>
                    <th className="px-4 py-3">RPL Status</th>
                    <th className="px-4 py-3">Assigned Assessor</th>
                    <th className="px-4 py-3">Account</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paged.map((w) => (
                    <tr key={w.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#142B4A]">{w.account.fullName}</p>
                        <p className="text-xs text-slate-500">{w.account.district}, {w.account.state}</p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <Badge variant="navy">{w.experience.primaryTrade}</Badge>
                        <span className="ml-2 text-slate-600">{w.experience.yearsOfExperience} yrs</span>
                      </td>
                      <td className="px-4 py-3">
                        <AssessmentStatusBadge status={w.assessmentStatus} />
                      </td>
                      <td className="px-4 py-3">
                        <Select
                          value={w.assignedAssessorId}
                          onChange={(e) => assignAssessorToWorker(w.id, e.target.value)}
                          className="h-8 w-44 text-xs"
                        >
                          {state.assessors.map((a) => (
                            <option key={a.id} value={a.id}>{a.account.fullName}</option>
                          ))}
                        </Select>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={w.account.status === 'Active' ? 'success' : 'danger'}>
                          {w.account.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5">
                        <Button size="sm" variant="ghost" onClick={() => setSelectedWorker(w)}>
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleUserStatus('worker', w.id)}
                        >
                          {w.account.status === 'Active' ? 'Suspend' : 'Activate'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
              <span>Page {page} of {totalPages}</span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Modal
          open={!!selectedWorker}
          onClose={() => setSelectedWorker(null)}
          title={selectedWorker?.account.fullName ?? ''}
          description={selectedWorker ? `${selectedWorker.experience.primaryTrade} • ${selectedWorker.account.email}` : ''}
        >
          {selectedWorker && (
            <div className="space-y-3 text-xs">
              <p><strong>Experience Narrative:</strong> {selectedWorker.experience.narrative || 'Not submitted'}</p>
              <p><strong>Qualification Match (Demo):</strong> {selectedWorker.aiMapping?.qualificationPackRef ?? 'Not mapped'}</p>
              <p><strong>Evidence Uploaded:</strong> {selectedWorker.evidence.length} files</p>
            </div>
          )}
        </Modal>
      </DashboardLayout>
    );
  }

  // ASSESSORS TABLE
  if (section === 'assessors') {
    const filtered = state.assessors.filter(
      (a) =>
        a.account.fullName.toLowerCase().includes(search.toLowerCase()) ||
        a.assessorCode.toLowerCase().includes(search.toLowerCase())
    );
    return (
      <DashboardLayout title="Manage Assessors" subtitle="Accredited trade assessors and regional evaluation centres">
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-[#0D9488]" />
              Registered Assessors ({filtered.length})
            </CardTitle>
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search assessor or code..."
              className="sm:w-64"
            />
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500">
                    <th className="px-4 py-3">Assessor</th>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Accredited Trades</th>
                    <th className="px-4 py-3">Completed / Assigned</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((a) => (
                    <tr key={a.id}>
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#142B4A]">{a.account.fullName}</p>
                        <p className="text-xs text-slate-500">{a.centerLocation}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{a.assessorCode}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {a.accreditedTrades.map((t) => (
                            <Badge key={t} variant="teal">{t}</Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold">
                        {a.completedCount} / {a.assignedCount}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={a.account.status === 'Active' ? 'success' : 'danger'}>
                          {a.account.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" variant="outline" onClick={() => toggleUserStatus('assessor', a.id)}>
                          {a.account.status === 'Active' ? 'Suspend' : 'Activate'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  // TRADES MANAGEMENT
  if (section === 'trades') {
    return (
      <DashboardLayout title="Manage Supported Trades" subtitle="Configure vocational trades, core competencies, and active status">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {state.trades.map((trade) => (
            <Card key={trade.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wrench className="h-4 w-4 text-[#2563EB]" />
                    <h3 className="text-base font-extrabold text-[#142B4A]">{trade.name}</h3>
                  </div>
                  <Badge variant={trade.active ? 'success' : 'default'}>
                    {trade.active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <p className="text-xs font-semibold text-[#0D9488]">{trade.sector} • {trade.demoQpCode}</p>
                <p className="text-xs text-slate-600">{trade.description}</p>
                <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="text-slate-500">{trade.candidatesCount} demo candidates</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => addOrUpdateTrade({ ...trade, active: !trade.active })}
                  >
                    {trade.active ? 'Deactivate' : 'Activate'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </DashboardLayout>
    );
  }

  // QUALIFICATION PACKS MANAGEMENT
  if (section === 'qualifications') {
    const handleAddQp = (e: React.FormEvent) => {
      e.preventDefault();
      if (!qpForm.title.trim() || !qpForm.compName.trim()) return;
      addQualificationPack({
        demoCode: qpForm.demoCode,
        title: qpForm.title,
        trade: qpForm.trade,
        nsqfLevel: qpForm.nsqfLevel,
        minExperienceYears: qpForm.minExperienceYears,
        competencies: [
          {
            code: `${qpForm.demoCode}-C1`,
            name: qpForm.compName,
            criteria: qpForm.compCriteria || 'Demonstrates competency to industry standard.',
          },
        ],
      });
      setAddQpOpen(false);
    };

    return (
      <DashboardLayout title="Qualification Packs (Demo Data)" subtitle="Manage structured demonstration qualification standards and competency criteria">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-700" />
              <span>All Qualification Pack codes below are structured demonstration references for SIH26242 and do not replicate official NCVET codes.</span>
            </div>
            <Button size="sm" variant="secondary" onClick={() => setAddQpOpen(true)}>
              <Plus className="h-4 w-4" />
              Add Demo Qualification Pack
            </Button>
          </div>

          <div className="space-y-4">
            {state.qualificationPacks.map((qp) => (
              <Card key={qp.id}>
                <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-[#2563EB]" />
                      <CardTitle>{qp.title}</CardTitle>
                    </div>
                    <CardDescription>
                      Code: <strong>{qp.demoCode}</strong> • Trade: {qp.trade} • Min Exp: {qp.minExperienceYears} yrs
                    </CardDescription>
                  </div>
                  <Badge variant="teal">{qp.nsqfLevel}</Badge>
                </CardHeader>
                <CardContent className="space-y-2">
                  {qp.competencies.map((c) => (
                    <div key={c.code} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                      <div className="flex items-center justify-between font-bold text-[#142B4A]">
                        <span>{c.name}</span>
                        <span className="font-mono text-slate-500">{c.code}</span>
                      </div>
                      <p className="mt-1 text-slate-600">{c.criteria}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <Modal open={addQpOpen} onClose={() => setAddQpOpen(false)} title="Add Demonstration Qualification Pack">
          <form onSubmit={handleAddQp} className="space-y-3">
            <div>
              <Label>Demo Reference Code</Label>
              <Input value={qpForm.demoCode} onChange={(e) => setQpForm((p) => ({ ...p, demoCode: e.target.value }))} />
            </div>
            <div>
              <Label>Qualification Title</Label>
              <Input
                value={qpForm.title}
                onChange={(e) => setQpForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g., Solar Rooftop Technician (Demo)"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Trade</Label>
                <Select value={qpForm.trade} onChange={(e) => setQpForm((p) => ({ ...p, trade: e.target.value as TradeName }))}>
                  {SUPPORTED_TRADES.map((t) => (
                    <option key={t.id} value={t.name}>{t.name}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Demo NSQF Level</Label>
                <Input value={qpForm.nsqfLevel} onChange={(e) => setQpForm((p) => ({ ...p, nsqfLevel: e.target.value }))} />
              </div>
            </div>
            <div>
              <Label>Core Competency Name</Label>
              <Input
                value={qpForm.compName}
                onChange={(e) => setQpForm((p) => ({ ...p, compName: e.target.value }))}
                placeholder="e.g., Inverter & DC Earthing Setup"
                required
              />
            </div>
            <div>
              <Label>Evaluation Criteria</Label>
              <Textarea
                rows={2}
                value={qpForm.compCriteria}
                onChange={(e) => setQpForm((p) => ({ ...p, compCriteria: e.target.value }))}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setAddQpOpen(false)}>Cancel</Button>
              <Button type="submit" variant="secondary">Save Demo QP</Button>
            </div>
          </form>
        </Modal>
      </DashboardLayout>
    );
  }

  // ANALYTICS
  if (section === 'analytics') {
    const statusDistribution = [
      { stage: 'Not Started', count: state.workers.filter((w) => w.assessmentStatus === 'Not Started').length },
      { stage: 'Profile Sub.', count: state.workers.filter((w) => w.assessmentStatus === 'Profile Submitted').length },
      { stage: 'AI Mapped', count: state.workers.filter((w) => w.assessmentStatus === 'AI Mapping Completed').length },
      { stage: 'Scheduled', count: state.workers.filter((w) => w.assessmentStatus === 'Assessment Scheduled').length },
      { stage: 'Evaluating', count: state.workers.filter((w) => w.assessmentStatus === 'Under Evaluation').length },
      { stage: 'Verified', count: state.workers.filter((w) => w.assessmentStatus === 'Verified').length },
    ];
    return (
      <DashboardLayout title="Platform Performance Analytics" subtitle="Live pipeline stage breakdown and evaluation insights">
        <Card>
          <CardHeader>
            <CardTitle>Candidate Pipeline Distribution</CardTitle>
            <CardDescription>Live count of candidates across the 6 RPL stages</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="stage" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Workers" fill="#2563EB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  // ASSESSMENTS OR REPORTS
  const filteredAssessments = state.assessments.filter(
    (a) =>
      a.workerName.toLowerCase().includes(search.toLowerCase()) ||
      a.trade.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout
      title={section === 'reports' ? 'Assessment Reports & Approvals' : 'All Assessment Records'}
      subtitle={
        section === 'reports'
          ? 'Review assessor submissions and approve certification recommendations'
          : 'Monitor practical evaluation progress across all centres'
      }
    >
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>{section === 'reports' ? 'Evaluation Reports' : 'Assessment Records'} ({filteredAssessments.length})</CardTitle>
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate or trade..."
            className="sm:w-64"
          />
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  <th className="px-4 py-3">Candidate</th>
                  <th className="px-4 py-3">Trade</th>
                  <th className="px-4 py-3">Assessor</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Recommendation</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAssessments.map((a) => {
                  const pct = calculateAssessmentPercentage(a.tasks.map((t) => t.score));
                  return (
                    <tr key={a.id}>
                      <td className="px-4 py-3 font-bold text-[#142B4A]">{a.workerName}</td>
                      <td className="px-4 py-3"><Badge variant="navy">{a.trade}</Badge></td>
                      <td className="px-4 py-3 text-xs text-slate-600">{a.assessorName}</td>
                      <td className="px-4 py-3 font-semibold">{pct > 0 ? `${pct}%` : 'Pending'}</td>
                      <td className="px-4 py-3"><AssessmentStatusBadge status={a.status} /></td>
                      <td className="px-4 py-3 text-xs">{a.recommendationStatus}</td>
                      <td className="px-4 py-3 text-right">
                        {a.recommendationStatus === 'Awaiting Admin Approval' ? (
                          <Button size="sm" variant="accent" onClick={() => approveAssessmentReport(a.id)}>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve
                          </Button>
                        ) : (
                          <Badge variant="default">{formatDate(a.scheduledDate)}</Badge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
};
