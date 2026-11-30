import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, ClipboardCheck, Eye, FolderUp, MapPin, ShieldCheck, UserCheck } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { AssessmentStatusBadge, VerificationStatusBadge } from '@/components/common/StatusBadge';
import { calculateAssessmentPercentage, formatDate } from '@/utils/helpers';

export const AssessorSectionPage: React.FC<{
  section: 'candidates' | 'queue' | 'verification' | 'evidence' | 'reports' | 'schedule';
}> = ({ section }) => {
  const { state, updateEvidenceVerification } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const meta = {
    candidates: {
      title: 'Assigned Candidates',
      subtitle: 'All RPL candidates assigned across accredited trades',
    },
    queue: {
      title: 'Assessment Queue',
      subtitle: 'Candidates awaiting practical scoring or evidence review',
    },
    verification: {
      title: 'Skill Verification Overview',
      subtitle: 'Cross-check AI-extracted competencies against practical evidence',
    },
    evidence: {
      title: 'Review Candidate Evidence',
      subtitle: 'Verify uploaded work photos, videos, and contractor experience letters',
    },
    reports: {
      title: 'Assessment Reports',
      subtitle: 'Completed evaluations and reports submitted for approval',
    },
    schedule: {
      title: 'Assessment Schedule',
      subtitle: 'Upcoming in-person and hybrid practical evaluation dates',
    },
  }[section];

  if (section === 'evidence') {
    const allEvidence = state.workers.flatMap((w) =>
      w.evidence.map((e) => ({ ...e, workerName: w.account.fullName, trade: w.experience.primaryTrade }))
    );
    return (
      <DashboardLayout title={meta.title} subtitle={meta.subtitle}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderUp className="h-5 w-5 text-[#2563EB]" />
              Candidate Evidence Queue ({allEvidence.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {allEvidence.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-bold text-[#142B4A]">{ev.fileName}</p>
                  <p className="text-xs text-slate-500">
                    Candidate: <strong>{ev.workerName}</strong> ({ev.trade}) • {ev.category} • {formatDate(ev.uploadedAt)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <VerificationStatusBadge status={ev.verificationStatus} />
                  <Button
                    size="sm"
                    variant="accent"
                    onClick={() => updateEvidenceVerification(ev.workerId, ev.id, 'Verified')}
                  >
                    Verify
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateEvidenceVerification(ev.workerId, ev.id, 'Needs Clarification')}
                  >
                    Request Clarification
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  if (section === 'schedule') {
    return (
      <DashboardLayout title={meta.title} subtitle={meta.subtitle}>
        <div className="grid gap-4 md:grid-cols-2">
          {state.assessments.map((a) => (
            <Card key={a.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="navy">{a.trade}</Badge>
                  <AssessmentStatusBadge status={a.status} />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#142B4A]">{a.workerName}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                    <Calendar className="h-3.5 w-3.5 text-[#2563EB]" />
                    {formatDate(a.scheduledDate)} • {a.mode}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-[#0D9488]" />
                    {a.assessmentCenter}
                  </p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => navigate(`/assessor/evaluate/${a.id}`)}>
                  Open Evaluation Workspace
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </DashboardLayout>
    );
  }

  const assessments = state.assessments.filter((a) => {
    if (section === 'queue' && a.status === 'Verified') return false;
    if (section === 'reports' && a.status !== 'Verified' && a.recommendationStatus === 'Pending Evaluation') {
      return false;
    }
    return (
      a.workerName.toLowerCase().includes(search.toLowerCase()) ||
      a.trade.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <DashboardLayout title={meta.title} subtitle={meta.subtitle}>
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              {section === 'verification' ? (
                <ShieldCheck className="h-5 w-5 text-[#0D9488]" />
              ) : (
                <ClipboardCheck className="h-5 w-5 text-[#2563EB]" />
              )}
              {meta.title} ({assessments.length})
            </CardTitle>
            <CardDescription>{meta.subtitle}</CardDescription>
          </div>
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by candidate or trade..."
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
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Recommendation</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assessments.map((a) => {
                  const pct = calculateAssessmentPercentage(a.tasks.map((t) => t.score));
                  return (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5 font-bold text-[#142B4A]">{a.workerName}</td>
                      <td className="px-4 py-3.5"><Badge variant="navy">{a.trade}</Badge></td>
                      <td className="px-4 py-3.5 font-semibold">{pct > 0 ? `${pct}%` : 'Pending'}</td>
                      <td className="px-4 py-3.5"><AssessmentStatusBadge status={a.status} /></td>
                      <td className="px-4 py-3.5 text-xs">{a.recommendationStatus}</td>
                      <td className="px-4 py-3.5 text-right">
                        <Button size="sm" variant="secondary" onClick={() => navigate(`/assessor/evaluate/${a.id}`)}>
                          {section === 'reports' ? <Eye className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}
                          {section === 'reports' ? 'View' : 'Evaluate'}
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
    </DashboardLayout>
  );
};
