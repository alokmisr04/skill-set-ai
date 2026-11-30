import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  FolderUp,
  Sparkles,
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
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AssessmentStatusBadge } from '@/components/common/StatusBadge';
import { StatCard } from '@/components/common/StatCard';
import { AssessmentStatus } from '@/types';
import { calculateAssessmentPercentage, cn } from '@/utils/helpers';

const STAGES: AssessmentStatus[] = [
  'Not Started',
  'Profile Submitted',
  'AI Mapping Completed',
  'Assessment Scheduled',
  'Under Evaluation',
  'Verified',
];

export const WorkerDashboard: React.FC = () => {
  const { state, getCurrentWorker } = useApp();
  const navigate = useNavigate();
  const worker = getCurrentWorker() ?? state.workers[0];
  const assessment = state.assessments.find((a) => a.workerId === worker.id) ?? state.assessments[0];

  const currentStageIndex = STAGES.indexOf(worker.assessmentStatus);
  const overallScorePct = assessment
    ? calculateAssessmentPercentage(assessment.tasks.map((t) => t.score))
    : 0;

  const progressChartData = assessment
    ? assessment.tasks.map((t, idx) => ({
        name: `Task ${idx + 1}`,
        taskTitle: t.title,
        score: t.score ?? 0,
        aiEstimate: t.aiSuggestedScore,
        max: t.maxMarks,
      }))
    : [];

  const recommendedActions = [
    {
      title: worker.experience.isDraft ? 'Complete & Submit Experience Declaration' : 'Review Experience Declaration',
      desc: worker.experience.isDraft
        ? 'Your experience is saved as a draft. Submit it to unlock AI skill mapping.'
        : 'Update tools, work types, or narrative anytime before final verification.',
      to: '/worker/experience',
      cta: worker.experience.isDraft ? 'Submit Experience' : 'Edit Experience',
      priority: worker.experience.isDraft,
    },
    {
      title: worker.aiMapping?.confirmed ? 'AI Skill Mapping Confirmed' : 'Run AI Skill Mapping',
      desc: worker.aiMapping
        ? `Mapped to ${worker.aiMapping.qualificationPackRef} (${worker.aiMapping.overallConfidence}% match).`
        : 'Extract competencies and check demonstration qualification alignment.',
      to: '/worker/ai-mapping',
      cta: worker.aiMapping ? 'View Mapping' : 'Analyse Skills',
      priority: !worker.aiMapping?.confirmed,
    },
    {
      title: 'Upload Supporting Work Evidence',
      desc: `${worker.evidence.length} file(s) uploaded. Add photos of practical work, tools, or safety practices.`,
      to: '/worker/evidence',
      cta: 'Manage Evidence',
      priority: worker.evidence.length < 2,
    },
    {
      title: 'Inspect Practical Assessment & Report',
      desc: 'Review assigned practical tasks, rubric criteria, and your Competency Report.',
      to: '/worker/assessment',
      cta: 'View Tasks',
      priority: false,
    },
  ];

  return (
    <DashboardLayout
      title="Worker Dashboard"
      subtitle="Track your Recognition of Prior Learning (RPL) progress, AI skill mapping, and assessment status"
    >
      <div className="space-y-6">
        {/* Welcome Banner */}
        <Card className="border-slate-200 bg-gradient-to-r from-[#142B4A] to-[#1D3D68] text-white">
          <CardContent className="p-6 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="border-teal-400/40 bg-[#0D9488]/30 text-teal-100">
                  {worker.experience.primaryTrade} • {worker.experience.yearsOfExperience} Years Experience
                </Badge>
                <Badge className="border-white/20 bg-white/10 text-white">
                  {worker.account.district}, {worker.account.state}
                </Badge>
              </div>
              <h2 className="mt-2.5 text-2xl font-extrabold">
                Welcome, {worker.account.fullName}
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-slate-200">
                {worker.experience.currentOccupation || `${worker.experience.primaryTrade} Practitioner`} — Manage your declared experience, AI competency matches, evidence portfolio, and practical evaluation.
              </p>
            </div>

            <div className="min-w-[230px] rounded-xl bg-white/10 p-4 backdrop-blur">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
                <span>Profile Completion</span>
                <span>{worker.profileCompletion}%</span>
              </div>
              <Progress
                value={worker.profileCompletion}
                className="mt-2 bg-white/20"
                indicatorClassName="bg-[#0D9488]"
              />
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-slate-300">Current Stage:</span>
                <span className="font-bold text-teal-200">{worker.assessmentStatus}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Skill Overview KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Extracted Skills"
            value={worker.aiMapping?.extractedSkills.length ?? worker.experience.skillsPossessed.length}
            sublabel={worker.aiMapping ? `${worker.aiMapping.overallConfidence}% AI match confidence` : 'Pending AI mapping'}
            icon={<Sparkles className="h-5 w-5" />}
            accent="teal"
            onClick={() => navigate('/worker/ai-mapping')}
          />
          <StatCard
            label="Target Qualification"
            value={worker.experience.primaryTrade}
            sublabel={worker.aiMapping?.suggestedNsqfLevel ?? 'Demo Ref Pending'}
            icon={<Award className="h-5 w-5" />}
            accent="navy"
            onClick={() => navigate('/worker/ai-mapping')}
          />
          <StatCard
            label="Evidence Portfolio"
            value={worker.evidence.length}
            sublabel={`${worker.evidence.filter((e) => e.verificationStatus === 'Verified').length} verified by assessor`}
            icon={<FolderUp className="h-5 w-5" />}
            accent="royal"
            onClick={() => navigate('/worker/evidence')}
          />
          <StatCard
            label="Assessment Score"
            value={overallScorePct > 0 ? `${overallScorePct}%` : 'Pending'}
            sublabel={
              assessment
                ? `${assessment.tasks.filter((t) => t.score !== null).length}/${assessment.tasks.length} tasks evaluated`
                : 'Not scheduled'
            }
            icon={<ClipboardCheck className="h-5 w-5" />}
            accent="emerald"
            onClick={() => navigate('/worker/assessment')}
          />
        </div>

        {/* Assessment Status Pipeline Card */}
        <Card>
          <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <CardTitle>Assessment Status Tracker</CardTitle>
              <CardDescription>End-to-end RPL progression from experience declaration to verification</CardDescription>
            </div>
            <AssessmentStatusBadge status={worker.assessmentStatus} />
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {STAGES.map((stage, idx) => {
                const reached = idx <= currentStageIndex;
                const active = idx === currentStageIndex;
                return (
                  <div
                    key={stage}
                    className={cn(
                      'rounded-xl border p-3 transition-colors',
                      active
                        ? 'border-[#2563EB] bg-blue-50/70'
                        : reached
                        ? 'border-emerald-200 bg-emerald-50/50'
                        : 'border-slate-200 bg-slate-50/60'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-400">0{idx + 1}</span>
                      {reached ? (
                        <CheckCircle2
                          className={cn('h-4 w-4', active ? 'text-[#2563EB]' : 'text-emerald-600')}
                        />
                      ) : (
                        <Clock className="h-4 w-4 text-slate-300" />
                      )}
                    </div>
                    <p className="mt-2 text-xs font-bold text-[#142B4A]">{stage}</p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Chart + Recommended Next Actions */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Assessment Progress by Practical Task (0–4 Rubric)</CardTitle>
              <CardDescription>
                Compares Assessor Verified Score vs. Preliminary AI Estimate (Demo Assessment)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={progressChartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                    <YAxis domain={[0, 4]} ticks={[0, 1, 2, 3, 4]} tick={{ fontSize: 12, fill: '#475569' }} />
                    <Tooltip
                      contentStyle={{ borderRadius: '8px', borderColor: '#CBD5E1', fontSize: '12px' }}
                    />
                    <Bar dataKey="score" name="Assessor Score" fill="#142B4A" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="aiEstimate" name="AI Preliminary Estimate" fill="#0D9488" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Recommended Next Actions</CardTitle>
              <CardDescription>Guided steps to complete your RPL recognition</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {recommendedActions.map((act) => (
                <div
                  key={act.title}
                  className={cn(
                    'rounded-xl border p-3.5 transition-colors',
                    act.priority ? 'border-blue-200 bg-blue-50/40' : 'border-slate-200 bg-white'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#142B4A]">{act.title}</p>
                      <p className="mt-0.5 text-xs text-slate-600">{act.desc}</p>
                    </div>
                    <Button size="sm" variant={act.priority ? 'secondary' : 'outline'} onClick={() => navigate(act.to)}>
                      {act.cta}
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Skills Summary + Recent Activities */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-6">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Declared Skills &amp; Tools Summary</CardTitle>
                <CardDescription>From your experience declaration &amp; AI skill extraction</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/worker/experience')}>
                Edit <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                  <Briefcase className="h-3.5 w-3.5 text-[#2563EB]" /> Skills Possessed
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(worker.experience.skillsPossessed.length > 0
                    ? worker.experience.skillsPossessed
                    : ['No skills added yet']
                  ).map((sk) => (
                    <Badge key={sk} variant="royal">{sk}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                  <Wrench className="h-3.5 w-3.5 text-[#0D9488]" /> Tools &amp; Equipment
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(worker.experience.toolsUsed.length > 0
                    ? worker.experience.toolsUsed
                    : ['No tools added yet']
                  ).map((tool) => (
                    <Badge key={tool} variant="teal">{tool}</Badge>
                  ))}
                </div>
              </div>
              <div className="flex justify-end pt-2 border-t border-slate-100">
                <Button variant="outline" size="sm" onClick={() => navigate('/worker/report')}>
                  <FileText className="h-4 w-4" />
                  Open Competency Report
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle>Recent Activities</CardTitle>
              <CardDescription>Latest actions and assessor updates on your application</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {worker.recentActivities.slice(0, 5).map((act) => (
                  <div key={act.id} className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                    <span
                      className={cn(
                        'mt-1 h-2.5 w-2.5 shrink-0 rounded-full',
                        act.type === 'success'
                          ? 'bg-emerald-500'
                          : act.type === 'warning'
                          ? 'bg-amber-500'
                          : 'bg-[#2563EB]'
                      )}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#142B4A]">{act.title}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">{act.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};
