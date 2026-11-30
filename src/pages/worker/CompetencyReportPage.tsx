import React from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Printer,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { calculateAssessmentPercentage, formatDate, RUBRIC_LABELS } from '@/utils/helpers';

export const CompetencyReportPage: React.FC = () => {
  const { state, getCurrentWorker, addToast } = useApp();
  const worker = getCurrentWorker() ?? state.workers[0];
  const assessment = state.assessments.find((a) => a.workerId === worker.id) ?? state.assessments[0];

  const overallScorePct = assessment
    ? calculateAssessmentPercentage(assessment.tasks.map((t) => t.score))
    : 0;

  const radarData = assessment
    ? [
        { subject: 'Technical Knowledge', score: assessment.radarScores.technicalKnowledge, fullMark: 100 },
        { subject: 'Practical Execution', score: assessment.radarScores.practicalExecution, fullMark: 100 },
        { subject: 'Safety Awareness', score: assessment.radarScores.safetyAwareness, fullMark: 100 },
        { subject: 'Troubleshooting', score: assessment.radarScores.troubleshooting, fullMark: 100 },
        { subject: 'Equipment Handling', score: assessment.radarScores.equipmentHandling, fullMark: 100 },
      ]
    : [];

  const skillsAchieved = assessment
    ? assessment.tasks.filter((t) => (t.score ?? 0) >= 3).map((t) => t.competency)
    : [];
  const skillsNeedingImprovement = [
    ...(assessment ? assessment.tasks.filter((t) => t.score !== null && t.score < 3).map((t) => t.competency) : []),
    ...(worker.aiMapping?.missingCompetencies.map((m) => m.name) ?? []),
  ];

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    // Trigger clean downloadable report summary + print-to-PDF dialog for hackathon demo
    const summaryText = [
      'SKILLSET AI - COMPETENCY ASSESSMENT REPORT (DEMO PROTOTYPE)',
      '================================================================',
      `Candidate: ${worker.account.fullName}`,
      `Trade: ${worker.experience.primaryTrade} (${worker.experience.yearsOfExperience} Years Experience)`,
      `Location: ${worker.account.district}, ${worker.account.state}`,
      `Matched Qualification (Demo Ref): ${worker.aiMapping?.qualificationPackRef ?? 'N/A'}`,
      `Overall Assessment Score: ${overallScorePct}%`,
      `Recommendation Status: ${assessment?.recommendationStatus ?? 'Pending'}`,
      '',
      'TASK RESULTS (0-4 RUBRIC):',
      ...(assessment?.tasks.map(
        (t, i) => `  ${i + 1}. ${t.title}: ${t.score !== null ? `${t.score}/4 (${RUBRIC_LABELS[t.score].short})` : 'Pending'}`
      ) ?? []),
      '',
      `Assessor Remarks: ${assessment?.overallRemarks || 'Pending'}`,
      '',
      'IMPORTANT NOTICE: This Competency Assessment Report summarises RPL evaluation results.',
      'It is NOT an officially issued government certificate.',
    ].join('\n');

    const blob = new Blob([summaryText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SkillSet_AI_Competency_Report_${worker.account.fullName.replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    addToast({
      title: 'Report Downloaded & Print-to-PDF Ready',
      description: 'Use Print Report -> Save as PDF for formatted PDF output, or view the downloaded summary.',
      variant: 'success',
    });
  };

  return (
    <DashboardLayout
      title="Competency Assessment Report"
      subtitle="Standardised RPL evaluation summary, radar competency profile, and certification recommendation"
    >
      <div className="space-y-6">
        {/* Action Bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <Badge variant="navy" className="px-3 py-1">
            Report ID: {assessment?.id ?? 'RPT-DEMO'}
          </Badge>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="h-4 w-4" />
              Print Report
            </Button>
            <Button variant="secondary" onClick={handleDownloadPdf}>
              <Download className="h-4 w-4" />
              Download PDF Report
            </Button>
          </div>
        </div>

        {/* Assessment Result vs Official Certificate Distinction Banner */}
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
          <ShieldAlert className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
          <div>
            <p className="font-bold">Assessment Record — Distinct from Official Certificate</p>
            <p className="mt-0.5">
              This document is an <strong>Assessment Result &amp; Certification Recommendation</strong> generated from assessor-verified practical tasks and evidence. It is not an officially issued government or Sector Skill Council certificate.
            </p>
          </div>
        </div>

        {/* Printable Report Container */}
        <div className="print-container space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          {/* Header Block */}
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0D9488]">
                SkillSet AI • Recognition of Prior Learning (SIH26242 Prototype)
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-[#142B4A]">{worker.account.fullName}</h2>
              <p className="text-sm text-slate-600">
                {worker.experience.primaryTrade} • {worker.experience.yearsOfExperience} Years Experience •{' '}
                {worker.account.district}, {worker.account.state}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Matched Qualification (Demo Ref):{' '}
                <strong>{worker.aiMapping?.qualificationPackRef ?? 'DEMO-QP-ELE-01'}</strong> •{' '}
                {worker.aiMapping?.suggestedNsqfLevel}
              </p>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] px-5 py-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">Overall Score</p>
                <p className="text-3xl font-extrabold text-[#142B4A]">{overallScorePct}%</p>
              </div>
              <div className="h-10 w-px bg-slate-200" />
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">Recommendation Status</p>
                <Badge
                  variant={
                    assessment?.recommendationStatus.includes('Approved') ||
                    assessment?.recommendationStatus.includes('Recommended')
                      ? 'success'
                      : 'warning'
                  }
                  className="mt-1"
                >
                  {assessment?.recommendationStatus ?? 'Pending Evaluation'}
                </Badge>
              </div>
            </div>
          </div>

          {/* Radar Chart + Skills Achieved / Improvement */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-6 border-slate-200 shadow-none">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <TrendingUp className="h-4 w-4 text-[#2563EB]" />
                  5-Dimension Competency Profile
                </CardTitle>
                <CardDescription>Visual evaluation across core practical dimensions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                      <PolarGrid stroke="#CBD5E1" />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#1E293B' }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                      <Radar
                        name={worker.account.fullName}
                        dataKey="score"
                        stroke="#2563EB"
                        fill="#0D9488"
                        fillOpacity={0.35}
                      />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                <h4 className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  Skills Achieved (Score 3–4 / Competent)
                </h4>
                <ul className="mt-2.5 space-y-1.5 text-xs text-emerald-950">
                  {skillsAchieved.length > 0 ? (
                    skillsAchieved.map((s) => <li key={s}>• {s}</li>)
                  ) : (
                    <li>• Pending final assessor scoring</li>
                  )}
                </ul>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                <h4 className="flex items-center gap-2 text-sm font-bold text-amber-900">
                  <Award className="h-4 w-4 text-amber-700" />
                  Skills Requiring Improvement / Gap Training
                </h4>
                <ul className="mt-2.5 space-y-1.5 text-xs text-amber-950">
                  {skillsNeedingImprovement.length > 0 ? (
                    skillsNeedingImprovement.map((s) => <li key={s}>• {s}</li>)
                  ) : (
                    <li>• No major skill gaps flagged</li>
                  )}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                <p className="font-bold text-[#142B4A]">Assessor Remarks ({assessment?.assessorName})</p>
                <p className="mt-1 text-slate-700">
                  {assessment?.overallRemarks || 'Assessor final remarks will appear upon evaluation completion.'}
                </p>
              </div>
            </div>
          </div>

          {/* Competency Assessment Results Table */}
          <div>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-[#142B4A]">
              Competency Assessment Results
            </h3>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase">
                  <tr>
                    <th className="px-4 py-3">Task &amp; Competency</th>
                    <th className="px-4 py-3">Score (0–4)</th>
                    <th className="px-4 py-3">Proficiency Band</th>
                    <th className="px-4 py-3">Assessor Comments</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assessment?.tasks.map((t) => (
                    <tr key={t.id}>
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#142B4A]">{t.title}</p>
                        <p className="text-slate-500">{t.competency}</p>
                      </td>
                      <td className="px-4 py-3 font-bold text-[#142B4A]">
                        {t.score !== null ? `${t.score} / ${t.maxMarks}` : 'Pending'}
                      </td>
                      <td className="px-4 py-3">
                        {t.score !== null ? (
                          <span className={`inline-block rounded-full border px-2.5 py-0.5 font-semibold ${RUBRIC_LABELS[t.score].color}`}>
                            {RUBRIC_LABELS[t.score].short}
                          </span>
                        ) : (
                          <Badge variant="default">Not Yet Scored</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{t.assessorComments || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Evidence References & Assessment History */}
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                Evidence References ({worker.evidence.length})
              </h4>
              <div className="space-y-1.5 text-xs">
                {worker.evidence.map((ev) => (
                  <div key={ev.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2">
                    <span className="font-medium text-[#142B4A]">{ev.fileName}</span>
                    <Badge variant={ev.verificationStatus === 'Verified' ? 'success' : 'warning'}>
                      {ev.verificationStatus}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                Assessment History
              </h4>
              <div className="space-y-1.5 text-xs">
                {assessment?.history.map((h, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                    <span className="text-slate-700">{h.event}</span>
                    <span className="text-slate-400 shrink-0 ml-2">{formatDate(h.date)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
