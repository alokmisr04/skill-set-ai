import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Briefcase, Edit3, Globe, MapPin, Phone, Mail, ShieldCheck, Wrench } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { AssessmentStatusBadge } from '@/components/common/StatusBadge';

export const WorkerProfilePage: React.FC = () => {
  const { state, getCurrentWorker } = useApp();
  const navigate = useNavigate();
  const worker = getCurrentWorker() ?? state.workers[0];
  const assessor = state.assessors.find((a) => a.id === worker.assignedAssessorId);

  return (
    <DashboardLayout
      title="My Profile"
      subtitle="Candidate personal details, trade background, and RPL registration summary"
    >
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#142B4A] text-xl font-extrabold text-white">
                {worker.account.avatarInitials}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-extrabold text-[#142B4A]">{worker.account.fullName}</h2>
                  <AssessmentStatusBadge status={worker.assessmentStatus} />
                </div>
                <p className="mt-1 text-sm font-medium text-[#0D9488]">
                  {worker.experience.primaryTrade} • {worker.experience.yearsOfExperience} Years Experience
                </p>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {worker.account.district}, {worker.account.state}</span>
                  <span className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> {worker.account.mobile}</span>
                  <span className="inline-flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> {worker.account.email}</span>
                  <span className="inline-flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> {worker.account.preferredLanguage}</span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => navigate('/worker/settings')}>
                Account Settings
              </Button>
              <Button variant="secondary" onClick={() => navigate('/worker/experience')}>
                <Edit3 className="h-4 w-4" />
                Edit Experience
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Professional &amp; Experience Summary</CardTitle>
              <CardDescription>Self-declared vocational work history</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Current Occupation</p>
                  <p className="font-semibold text-[#142B4A]">{worker.experience.currentOccupation || 'Not specified'}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Previous Employment</p>
                  <p className="font-semibold text-[#142B4A]">{worker.experience.previousEmployment || 'Not specified'}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Work Environment</p>
                  <p className="font-semibold text-[#142B4A]">{worker.experience.workType}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Age / Gender</p>
                  <p className="font-semibold text-[#142B4A]">
                    {worker.experience.age} yrs {worker.experience.gender ? `• ${worker.experience.gender}` : ''}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 p-3.5">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Work Narrative</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {worker.experience.narrative || 'No narrative submitted yet.'}
                </p>
              </div>

              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase text-slate-500">
                  <Briefcase className="h-3.5 w-3.5 text-[#2563EB]" /> Skills Possessed
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {worker.experience.skillsPossessed.map((s) => (
                    <Badge key={s} variant="royal">{s}</Badge>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase text-slate-500">
                  <Wrench className="h-3.5 w-3.5 text-[#0D9488]" /> Tools &amp; Equipment
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {worker.experience.toolsUsed.map((t) => (
                    <Badge key={t} variant="teal">{t}</Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-5 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Readiness</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm font-semibold">
                  <span>Completion</span>
                  <span>{worker.profileCompletion}%</span>
                </div>
                <Progress value={worker.profileCompletion} indicatorClassName="bg-[#0D9488]" />
                <p className="text-xs text-slate-500">
                  Complete your experience narrative, AI skill mapping confirmation, and evidence uploads to reach 100%.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#0D9488]" />
                  Assigned Assessor &amp; Qualification
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Accredited Assessor</p>
                  <p className="font-bold text-[#142B4A]">{assessor?.account.fullName ?? 'Pending Assignment'}</p>
                  <p className="text-xs text-slate-500">{assessor?.centerLocation}</p>
                </div>
                <div className="rounded-lg bg-blue-50/70 border border-blue-200 p-3">
                  <p className="text-xs text-blue-700 flex items-center gap-1 font-semibold">
                    <Award className="h-3.5 w-3.5" /> Mapped Reference
                  </p>
                  <p className="mt-0.5 font-bold text-[#142B4A]">
                    {worker.aiMapping?.qualificationPackRef ?? 'Not mapped yet'}
                  </p>
                  <p className="text-xs text-slate-600">{worker.aiMapping?.suggestedNsqfLevel}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
