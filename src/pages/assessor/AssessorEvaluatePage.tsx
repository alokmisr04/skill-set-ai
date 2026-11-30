import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BrainCircuit,
  CheckCircle2,
  Eye,
  FileText,
  Film,
  Image as ImageIcon,
  MessageSquareWarning,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/progress-modal';
import { AssessmentStatusBadge, VerificationStatusBadge } from '@/components/common/StatusBadge';
import { EvidenceItem, PracticalTask, RubricScore } from '@/types';
import { calculateAssessmentPercentage, cn, formatDate, RUBRIC_LABELS } from '@/utils/helpers';

export const AssessorEvaluatePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state, updateEvidenceVerification, saveAssessmentEvaluation } = useApp();

  const assessment =
    state.assessments.find((a) => a.id === id) ?? state.assessments[0];
  const worker =
    state.workers.find((w) => w.id === assessment?.workerId) ?? state.workers[0];

  const [tasks, setTasks] = useState<PracticalTask[]>(assessment?.tasks ?? []);
  const [overallRemarks, setOverallRemarks] = useState(assessment?.overallRemarks ?? '');
  const [previewEvidence, setPreviewEvidence] = useState<EvidenceItem | null>(null);
  const [confirmModal, setConfirmModal] = useState<'complete' | 'submit_approval' | null>(null);
  const [requestEvidenceOpen, setRequestEvidenceOpen] = useState(false);
  const [evidenceNote, setEvidenceNote] = useState('');

  useEffect(() => {
    if (assessment) {
      setTasks(assessment.tasks);
      setOverallRemarks(assessment.overallRemarks);
    }
  }, [assessment?.id]);

  if (!assessment || !worker) {
    return (
      <DashboardLayout title="Assessor Evaluation">
        <Card>
          <CardContent className="p-8 text-center">Assessment record not found.</CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  const updateTask = (taskId: string, patch: Partial<PracticalTask>) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const next = { ...t, ...patch };
        if (patch.score !== undefined && patch.score !== null) {
          next.overriddenAi = patch.score !== t.aiSuggestedScore;
          next.status = next.verified ? 'Verified' : 'Completed';
        }
        return next;
      })
    );
  };

  const overallPct = calculateAssessmentPercentage(tasks.map((t) => t.score));

  const buildUpdatedAssessmentPayload = () => {
    const scoredTasks = tasks.filter((t) => t.score !== null);
    const avgRatio = scoredTasks.length > 0 ? overallPct : 75;
    return {
      tasks,
      overallRemarks,
      radarScores: {
        technicalKnowledge: Math.min(100, Math.max(50, avgRatio - 2)),
        practicalExecution: Math.min(100, Math.max(50, avgRatio + 4)),
        safetyAwareness: Math.min(100, Math.max(50, avgRatio - 4)),
        troubleshooting: Math.min(100, Math.max(50, avgRatio)),
        equipmentHandling: Math.min(100, Math.max(50, avgRatio + 3)),
      },
    };
  };

  const handleAction = (type: 'save' | 'complete' | 'submit_approval') => {
    saveAssessmentEvaluation(assessment.id, buildUpdatedAssessmentPayload(), type);
    setConfirmModal(null);
  };

  const handleRequestEvidence = () => {
    saveAssessmentEvaluation(
      assessment.id,
      buildUpdatedAssessmentPayload(),
      'request_evidence',
      evidenceNote || 'Please upload clearer evidence for practical verification.'
    );
    setRequestEvidenceOpen(false);
    setEvidenceNote('');
  };

  return (
    <DashboardLayout
      title={`Assessor Evaluation Workspace — ${worker.account.fullName}`}
      subtitle={`${assessment.trade} • ${assessment.id} • Scheduled ${formatDate(assessment.scheduledDate)}`}
    >
      <div className="space-y-6">
        {/* Top Context & Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="outline" size="sm" onClick={() => navigate('/assessor/dashboard')}>
            <ArrowLeft className="h-4 w-4" />
            Back to Assessor Dashboard
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Switch Candidate:</span>
            <Select
              value={assessment.id}
              onChange={(e) => navigate(`/assessor/evaluate/${e.target.value}`)}
              className="h-8 w-56 text-xs"
            >
              {state.assessments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.workerName} ({a.trade})
                </option>
              ))}
            </Select>
            <AssessmentStatusBadge status={assessment.status} />
          </div>
        </div>

        {/* Left & Right Split Panel */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT PANEL: Worker Profile, Experience Declaration, Extracted Skills & QP Mapping */}
          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle>Candidate Profile &amp; AI Skill Mapping</CardTitle>
              <CardDescription>
                Review candidate&apos;s declared experience and preliminary AI competency extraction
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#142B4A] text-sm font-extrabold text-white">
                  {worker.account.avatarInitials}
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#142B4A]">{worker.account.fullName}</p>
                  <p className="text-slate-600">
                    {worker.experience.primaryTrade} • {worker.experience.yearsOfExperience} Years •{' '}
                    {worker.account.district}, {worker.account.state}
                  </p>
                  <p className="text-slate-500">Language: {worker.account.preferredLanguage}</p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-3.5">
                <p className="font-bold uppercase tracking-wide text-slate-500">Experience Declaration</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{worker.experience.narrative}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {worker.experience.toolsUsed.map((tool) => (
                    <Badge key={tool} variant="default">Tool: {tool}</Badge>
                  ))}
                </div>
              </div>

              {worker.aiMapping && (
                <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-bold text-[#142B4A]">
                      <BrainCircuit className="h-4 w-4 text-[#2563EB]" />
                      Qualification Match (Demo Ref)
                    </span>
                    <Badge variant="teal">{worker.aiMapping.overallConfidence}% AI Match</Badge>
                  </div>
                  <p className="font-semibold text-[#142B4A]">{worker.aiMapping.qualificationPackRef}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {worker.aiMapping.extractedSkills.map((sk) => (
                      <Badge key={sk} variant="royal">{sk}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* RIGHT PANEL: Uploaded Evidence & Verification Status */}
          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle>Submitted Evidence Portfolio ({worker.evidence.length})</CardTitle>
              <CardDescription>
                Inspect photos, videos, and documents and update verification status
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 max-h-[460px] overflow-y-auto scrollbar-thin">
              {worker.evidence.map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => setPreviewEvidence(ev)}
                      className="flex h-14 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100 hover:opacity-90"
                    >
                      {ev.previewUrl ? (
                        <img src={ev.previewUrl} alt={ev.fileName} className="h-full w-full object-cover" />
                      ) : ev.fileType === 'video' ? (
                        <Film className="h-5 w-5 text-[#2563EB]" />
                      ) : ev.fileType === 'image' ? (
                        <ImageIcon className="h-5 w-5 text-[#0D9488]" />
                      ) : (
                        <FileText className="h-5 w-5 text-[#142B4A]" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#142B4A]">{ev.fileName}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <Badge variant="default">{ev.category}</Badge>
                        <VerificationStatusBadge status={ev.verificationStatus} />
                      </div>
                      {ev.description && (
                        <p className="mt-1 truncate text-[11px] text-slate-500">{ev.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button size="sm" variant="ghost" onClick={() => setPreviewEvidence(ev)}>
                      <Eye className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant={ev.verificationStatus === 'Verified' ? 'accent' : 'outline'}
                      onClick={() => updateEvidenceVerification(worker.id, ev.id, 'Verified')}
                    >
                      Verify
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-amber-700 border-amber-200 hover:bg-amber-50"
                      onClick={() => updateEvidenceVerification(worker.id, ev.id, 'Needs Clarification')}
                    >
                      Flag
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Assessment Section */}
        <Card>
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Competency Evaluation Rubric (0–4 Scale)</CardTitle>
              <CardDescription>
                AI score suggestions are recommendations only. Override any suggestion with a clear justification.
              </CardDescription>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-right">
              <p className="text-[11px] font-bold uppercase text-slate-500">Current Score</p>
              <p className="text-xl font-extrabold text-[#142B4A]">{overallPct}%</p>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            {tasks.map((task, idx) => (
              <div key={task.id} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-4">
                <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="navy">Competency 0{idx + 1}</Badge>
                      <h4 className="text-sm font-extrabold text-[#142B4A]">{task.title}</h4>
                      {task.overriddenAi && (
                        <Badge variant="warning">AI Suggestion Overridden</Badge>
                      )}
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#0D9488]">{task.competency}</p>
                    <p className="mt-1 text-xs text-slate-600">
                      <strong>Criteria:</strong> {task.criteria}
                    </p>
                  </div>

                  {/* Verified Toggle */}
                  <button
                    type="button"
                    onClick={() => updateTask(task.id, { verified: !task.verified, status: !task.verified ? 'Verified' : 'Completed' })}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors shrink-0',
                      task.verified
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                    )}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {task.verified ? 'Verified' : 'Not Verified'}
                  </button>
                </div>

                {/* AI Recommendation Box */}
                <div className="flex flex-col gap-2 rounded-lg border border-blue-200 bg-blue-50/70 p-3 text-xs sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-2">
                    <Sparkles className="h-4 w-4 shrink-0 text-[#2563EB] mt-0.5" />
                    <div>
                      <span className="font-bold text-[#142B4A]">
                        AI Recommendation (Advisory Only): {RUBRIC_LABELS[task.aiSuggestedScore].label}
                      </span>
                      <p className="mt-0.5 text-slate-600">Reason: {task.aiSuggestionReason}</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      updateTask(task.id, {
                        score: task.aiSuggestedScore,
                        overriddenAi: false,
                        overrideJustification: '',
                      })
                    }
                  >
                    Accept AI Score ({task.aiSuggestedScore})
                  </Button>
                </div>

                {/* Scoring Dropdown + Evidence Ref + Remarks */}
                <div className="grid gap-4 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <Label>Assessor Score (0–4 Rubric)</Label>
                    <Select
                      value={task.score === null ? '' : String(task.score)}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateTask(task.id, {
                          score: val === '' ? null : (Number(val) as RubricScore),
                        });
                      }}
                    >
                      <option value="">Select score...</option>
                      {([0, 1, 2, 3, 4] as RubricScore[]).map((s) => (
                        <option key={s} value={s}>
                          {RUBRIC_LABELS[s].label}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="md:col-span-4">
                    <Label>Primary Evidence Reference</Label>
                    <Select
                      value={task.evidenceIds[0] ?? ''}
                      onChange={(e) =>
                        updateTask(task.id, {
                          evidenceIds: e.target.value ? [e.target.value] : [],
                        })
                      }
                    >
                      <option value="">No evidence linked</option>
                      {worker.evidence.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          {ev.fileName} ({ev.verificationStatus})
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="md:col-span-4">
                    <Label>Assessor Remarks</Label>
                    <Input
                      value={task.assessorComments}
                      onChange={(e) => updateTask(task.id, { assessorComments: e.target.value })}
                      placeholder="Observation notes on practical task..."
                    />
                  </div>
                </div>

                {/* Override Justification if assessor score differs from AI suggestion */}
                {task.score !== null && task.score !== task.aiSuggestedScore && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3">
                    <Label className="text-amber-900 flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Override Justification Required (Score {task.score} differs from AI suggestion {task.aiSuggestedScore})
                    </Label>
                    <Input
                      value={task.overrideJustification ?? ''}
                      onChange={(e) => updateTask(task.id, { overrideJustification: e.target.value })}
                      placeholder="Explain why you overrode the AI recommendation..."
                      className="bg-white"
                    />
                  </div>
                )}
              </div>
            ))}

            {/* Overall Remarks */}
            <div>
              <Label>Overall Assessor Remarks &amp; Summary</Label>
              <Textarea
                rows={3}
                value={overallRemarks}
                onChange={(e) => setOverallRemarks(e.target.value)}
                placeholder="Provide holistic feedback on the candidate's readiness, safety compliance, and gaps..."
              />
            </div>

            {/* Bottom Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => handleAction('save')}>
                  <Save className="h-4 w-4" />
                  Save Evaluation
                </Button>
                <Button
                  variant="outline"
                  className="border-amber-300 text-amber-800 hover:bg-amber-50"
                  onClick={() => setRequestEvidenceOpen(true)}
                >
                  <MessageSquareWarning className="h-4 w-4" />
                  Request Additional Evidence
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => setConfirmModal('complete')}>
                  <CheckCircle2 className="h-4 w-4" />
                  Mark Assessment Complete
                </Button>
                <Button variant="accent" onClick={() => setConfirmModal('submit_approval')}>
                  <Send className="h-4 w-4" />
                  Submit for Approval
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Confirmation Modal */}
      <Modal
        open={!!confirmModal}
        onClose={() => setConfirmModal(null)}
        title={
          confirmModal === 'submit_approval'
            ? 'Confirm Final Submission for Approval'
            : 'Confirm Assessment Completion'
        }
        description="Please review before finalizing your evaluation record."
      >
        <div className="space-y-4 text-sm">
          <p className="text-slate-600">
            {confirmModal === 'submit_approval'
              ? `You are about to submit ${worker.account.fullName}'s evaluation (${overallPct}%) to the Platform Administrator for final recommendation approval.`
              : `Mark all practical tasks for ${worker.account.fullName} as completed? You can still review before final approval submission.`}
          </p>
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
            Tasks scored: <strong>{tasks.filter((t) => t.score !== null).length} / {tasks.length}</strong> • Overall Score:{' '}
            <strong>{overallPct}%</strong>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfirmModal(null)}>Cancel</Button>
            <Button
              variant={confirmModal === 'submit_approval' ? 'accent' : 'secondary'}
              onClick={() => confirmModal && handleAction(confirmModal)}
            >
              Confirm &amp; Proceed
            </Button>
          </div>
        </div>
      </Modal>

      {/* Request Evidence Modal */}
      <Modal
        open={requestEvidenceOpen}
        onClose={() => setRequestEvidenceOpen(false)}
        title="Request Additional Evidence"
        description={`Notify ${worker.account.fullName} to upload specific supporting work evidence`}
      >
        <div className="space-y-4">
          <div>
            <Label>Specify Required Evidence</Label>
            <Textarea
              rows={3}
              value={evidenceNote}
              onChange={(e) => setEvidenceNote(e.target.value)}
              placeholder="e.g., Please upload a clear photo showing insulated gloves worn during earthing continuity testing."
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRequestEvidenceOpen(false)}>Cancel</Button>
            <Button variant="secondary" onClick={handleRequestEvidence}>Send Request</Button>
          </div>
        </div>
      </Modal>

      {/* Evidence Preview Modal */}
      <Modal
        open={!!previewEvidence}
        onClose={() => setPreviewEvidence(null)}
        title={previewEvidence?.fileName ?? ''}
        description={previewEvidence?.category}
        maxWidth="max-w-2xl"
      >
        {previewEvidence && (
          <div className="space-y-3">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center min-h-[220px]">
              {previewEvidence.previewUrl ? (
                <img src={previewEvidence.previewUrl} alt={previewEvidence.fileName} className="max-h-96 w-full object-contain" />
              ) : (
                <div className="p-8 text-center">
                  <FileText className="mx-auto h-10 w-10 text-[#142B4A]" />
                  <p className="mt-2 text-xs font-semibold">{previewEvidence.fileName}</p>
                </div>
              )}
            </div>
            <p className="text-xs text-slate-600">{previewEvidence.description}</p>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};
