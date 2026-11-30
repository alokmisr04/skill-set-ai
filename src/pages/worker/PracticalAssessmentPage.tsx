import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Info,
  Lock,
  MapPin,
  Paperclip,
  UserCheck,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress, Modal } from '@/components/ui/progress-modal';
import { AssessmentStatusBadge } from '@/components/common/StatusBadge';
import { calculateAssessmentPercentage, formatDate, RUBRIC_LABELS } from '@/utils/helpers';
import { RubricScore } from '@/types';

export const PracticalAssessmentPage: React.FC = () => {
  const { state, getCurrentWorker, attachEvidenceToTask } = useApp();
  const navigate = useNavigate();
  const worker = getCurrentWorker() ?? state.workers[0];
  const assessment = state.assessments.find((a) => a.workerId === worker.id) ?? state.assessments[0];

  const [attachTaskId, setAttachTaskId] = useState<string | null>(null);

  if (!assessment) {
    return (
      <DashboardLayout title="My Practical Assessment">
        <Card>
          <CardContent className="p-8 text-center text-sm text-slate-600">
            No practical assessment has been created for your profile yet.
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  const completedCount = assessment.tasks.filter((t) => t.score !== null).length;
  const progressPct = Math.round((completedCount / assessment.tasks.length) * 100);
  const overallScorePct = calculateAssessmentPercentage(assessment.tasks.map((t) => t.score));

  return (
    <DashboardLayout
      title="Practical Assessment Workspace"
      subtitle="View assigned practical tasks, competency rubric, schedule, and attach supporting evidence"
    >
      <div className="space-y-6">
        {/* Role-based Access Notice */}
        <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-xs text-blue-950">
          <Lock className="h-4 w-4 shrink-0 text-[#2563EB] mt-0.5" />
          <div>
            <span className="font-bold">Read-Only Scoring View for Candidates:</span> You can review your scheduled tasks, evaluation criteria, and link uploaded evidence. Only authorised accredited assessors can submit or modify final evaluation scores.
          </div>
        </div>

        {/* Schedule & Overall Score Summary */}
        <div className="grid gap-4 lg:grid-cols-12">
          <Card className="lg:col-span-8">
            <CardContent className="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="navy">{assessment.trade}</Badge>
                  <AssessmentStatusBadge status={assessment.status} />
                </div>
                <h2 className="text-lg font-extrabold text-[#142B4A]">
                  Practical Competency Assessment ({assessment.id})
                </h2>
                <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#2563EB]" />
                    Scheduled: <strong>{formatDate(assessment.scheduledDate)}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#0D9488]" />
                    {assessment.assessmentCenter}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-[#142B4A]" />
                    Assessor: <strong>{assessment.assessorName}</strong>
                  </span>
                </div>
              </div>
              <Button variant="outline" onClick={() => navigate('/worker/report')}>
                <FileText className="h-4 w-4" />
                View Report
              </Button>
            </CardContent>
          </Card>

          <Card className="lg:col-span-4">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Overall Competency Score
                </span>
                <span className="text-2xl font-extrabold text-[#142B4A]">
                  {completedCount > 0 ? `${overallScorePct}%` : 'Pending'}
                </span>
              </div>
              <Progress value={progressPct} indicatorClassName="bg-[#0D9488]" />
              <p className="text-xs text-slate-500">
                {completedCount} of {assessment.tasks.length} practical tasks evaluated by assessor
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Standardised 0-4 Rubric Legend */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Info className="h-4 w-4 text-[#2563EB]" />
              Standardised 0–4 Competency Scoring Rubric
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-5">
              {([0, 1, 2, 3, 4] as RubricScore[]).map((score) => (
                <div key={score} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${RUBRIC_LABELS[score].color}`}>
                  {RUBRIC_LABELS[score].label}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Practical Tasks List */}
        <div className="space-y-4">
          {assessment.tasks.map((task, index) => {
            const linkedEvidence = worker.evidence.filter((e) => task.evidenceIds.includes(e.id));
            return (
              <Card key={task.id} className="border-slate-200">
                <CardHeader className="pb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#142B4A] px-2 py-0.5 text-[11px] font-bold text-white">
                        TASK 0{index + 1}
                      </span>
                      <CardTitle className="text-base">{task.title}</CardTitle>
                    </div>
                    <CardDescription className="mt-1">{task.description}</CardDescription>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={task.status === 'Verified' ? 'success' : task.status === 'Completed' ? 'royal' : 'warning'}>
                      {task.status}
                    </Badge>
                    <Badge variant="navy">
                      {task.score !== null ? `${task.score} / ${task.maxMarks}` : `Max: ${task.maxMarks}`}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 text-xs">
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="font-bold uppercase tracking-wide text-slate-500">Competency Evaluated</p>
                      <p className="mt-1 font-semibold text-[#142B4A]">{task.competency}</p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="font-bold uppercase tracking-wide text-slate-500">Assessment Criteria</p>
                      <p className="mt-1 text-slate-700">{task.criteria}</p>
                    </div>
                  </div>

                  {task.assessorComments && (
                    <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-emerald-950">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
                      <div>
                        <span className="font-bold">Assessor Remarks:</span> {task.assessorComments}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-500 flex items-center gap-1">
                        <Paperclip className="h-3.5 w-3.5" /> Evidence Attached:
                      </span>
                      {linkedEvidence.length === 0 ? (
                        <span className="text-slate-400">None linked yet</span>
                      ) : (
                        linkedEvidence.map((ev) => (
                          <Badge key={ev.id} variant="teal">{ev.fileName}</Badge>
                        ))
                      )}
                    </div>
                    <Button size="sm" variant="outline" onClick={() => setAttachTaskId(task.id)}>
                      <Paperclip className="h-3.5 w-3.5" />
                      Attach Evidence
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Attach Evidence Modal */}
      <Modal
        open={!!attachTaskId}
        onClose={() => setAttachTaskId(null)}
        title="Attach Uploaded Evidence to Task"
        description="Select from your uploaded evidence portfolio to link with this practical task"
      >
        <div className="space-y-3">
          {worker.evidence.length === 0 ? (
            <p className="text-sm text-slate-500">
              You have not uploaded any evidence yet. Go to Upload Evidence first.
            </p>
          ) : (
            worker.evidence.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-xs"
              >
                <div>
                  <p className="font-bold text-[#142B4A]">{ev.fileName}</p>
                  <p className="text-slate-500">{ev.category} • {ev.verificationStatus}</p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    if (attachTaskId) {
                      attachEvidenceToTask(assessment.id, attachTaskId, ev.id);
                      setAttachTaskId(null);
                    }
                  }}
                >
                  Attach
                </Button>
              </div>
            ))
          )}
        </div>
      </Modal>
    </DashboardLayout>
  );
};
