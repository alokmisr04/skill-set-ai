import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Edit3,
  Eye,
  Loader2,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useApp } from '@/context/AppContext';
import { analyseWorkerExperience } from '@/services/aiService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/progress-modal';
import { CompetencyMappingItem } from '@/types';
import { cn } from '@/utils/helpers';

export const AISkillMappingPage: React.FC = () => {
  const { state, getCurrentWorker, saveWorkerAiMapping, addToast } = useApp();
  const navigate = useNavigate();
  const worker = getCurrentWorker() ?? state.workers[0];

  const [narrativeText, setNarrativeText] = useState(
    worker.experience.narrative ||
      'I have 10 years of experience in electrical wiring, MCB installation, switchboard repair and electrical troubleshooting.'
  );
  const [analysing, setAnalysing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState('');
  const [detailItem, setDetailItem] = useState<CompetencyMappingItem | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [newSkillText, setNewSkillText] = useState('');

  const mapping = worker.aiMapping;

  const handleAnalyse = async () => {
    if (!narrativeText.trim()) {
      addToast({ title: 'Please enter experience description first.', variant: 'warning' });
      return;
    }
    setAnalysing(true);
    setAnalysisStep('Tokenising worker experience narrative...');
    setTimeout(() => setAnalysisStep('Extracting trade skills & tool signatures...'), 450);
    setTimeout(() => setAnalysisStep('Matching competencies to demonstration qualification pack...'), 950);

    try {
      const result = await analyseWorkerExperience({
        workerId: worker.id,
        narrative: narrativeText,
        trade: worker.experience.primaryTrade,
        yearsOfExperience: worker.experience.yearsOfExperience,
        toolsUsed: worker.experience.toolsUsed,
      });
      saveWorkerAiMapping(worker.id, result, false);
      addToast({
        title: 'AI Skill Mapping Complete',
        description: `Extracted ${result.extractedSkills.length} skills for ${result.suggestedTrade}.`,
        variant: 'success',
      });
    } finally {
      setAnalysing(false);
      setAnalysisStep('');
    }
  };

  const handleConfirmMapping = () => {
    if (!mapping) return;
    const confirmedMappings: CompetencyMappingItem[] = mapping.mappings.map((m) => ({
      ...m,
      status: 'Confirmed',
    }));
    saveWorkerAiMapping(
      worker.id,
      {
        ...mapping,
        mappings: confirmedMappings,
        confirmed: true,
      },
      true
    );
  };

  const handleAddCustomSkill = () => {
    if (!mapping || !newSkillText.trim()) return;
    const skill = newSkillText.trim();
    const updated = {
      ...mapping,
      extractedSkills: [...mapping.extractedSkills, skill],
      mappings: [
        ...mapping.mappings,
        {
          id: `custom-${Date.now()}`,
          extractedSkill: skill,
          matchedCompetency: `${skill} — Candidate Declared Competency`,
          qualificationReference: `DEMO-COMP-CUSTOM`,
          matchConfidence: 80,
          status: 'Edited' as const,
          rationale: 'Manually added by candidate during skill review for assessor verification.',
        },
      ],
    };
    saveWorkerAiMapping(worker.id, updated, false);
    setNewSkillText('');
    addToast({ title: `Added skill "${skill}" to mapping`, variant: 'info' });
  };

  const handleRemoveSkill = (itemId: string, skillName: string) => {
    if (!mapping) return;
    saveWorkerAiMapping(
      worker.id,
      {
        ...mapping,
        extractedSkills: mapping.extractedSkills.filter((s) => s !== skillName),
        mappings: mapping.mappings.filter((m) => m.id !== itemId),
      },
      false
    );
  };

  return (
    <DashboardLayout
      title="AI Skill Mapping Module"
      subtitle="Extract competencies from informal work experience and map to demonstration qualification standards"
    >
      <div className="space-y-6">
        {/* Important AI Disclaimer */}
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
          <ShieldAlert className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
          <div>
            <p className="font-bold">Decision-Support Notice — Not an Official Certification</p>
            <p className="mt-0.5 text-amber-900">
              AI skill extraction and confidence indicators assist candidates and assessors by organizing self-declared experience. Qualification codes shown (e.g., <code>DEMO-QP-ELE-01</code>) are demonstration references only. AI confidence scores do not constitute an official qualification or certification decision.
            </p>
          </div>
        </div>

        {/* Experience Input & Run Analysis */}
        <Card>
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle>Submitted Worker Experience</CardTitle>
              <CardDescription>
                Trade: <strong>{worker.experience.primaryTrade}</strong> • {worker.experience.yearsOfExperience} Years Experience
              </CardDescription>
            </div>
            <Button variant="secondary" onClick={handleAnalyse} disabled={analysing}>
              {analysing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analysing Experience...
                </>
              ) : (
                <>
                  <BrainCircuit className="h-4 w-4" />
                  Analyse Experience
                </>
              )}
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              rows={3}
              value={narrativeText}
              onChange={(e) => setNarrativeText(e.target.value)}
              placeholder="Describe your hands-on experience..."
            />

            {analysing && (
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#142B4A]">
                  <Sparkles className="h-4 w-4 animate-pulse text-[#2563EB]" />
                  <span>SkillSet AI NLP Engine Processing...</span>
                </div>
                <p className="text-xs text-slate-600">{analysisStep}</p>
                <Progress value={68} indicatorClassName="bg-[#0D9488] animate-pulse" />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Mapping Output */}
        {mapping && (
          <>
            {/* Summary Cards */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="border-slate-200">
                <CardContent className="p-5">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Suggested Trade &amp; Level
                  </p>
                  <p className="mt-1.5 text-lg font-extrabold text-[#142B4A]">{mapping.suggestedTrade}</p>
                  <Badge variant="teal" className="mt-2">{mapping.suggestedNsqfLevel}</Badge>
                </CardContent>
              </Card>

              <Card className="border-slate-200">
                <CardContent className="p-5">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Qualification Pack Match (Demo)
                  </p>
                  <p className="mt-1.5 text-sm font-bold text-[#142B4A]">{mapping.qualificationPackRef}</p>
                  <p className="mt-1 text-xs text-slate-500">{mapping.qualificationTitle}</p>
                </CardContent>
              </Card>

              <Card className="border-slate-200">
                <CardContent className="p-5">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Overall AI Match Confidence
                  </p>
                  <div className="mt-1.5 flex items-baseline gap-2">
                    <span className="text-2xl font-extrabold text-[#2563EB]">{mapping.overallConfidence}%</span>
                    <Badge variant={mapping.confirmed ? 'success' : 'warning'}>
                      {mapping.confirmed ? 'Confirmed by Candidate' : 'Draft Mapping'}
                    </Badge>
                  </div>
                  <Progress value={mapping.overallConfidence} className="mt-2" indicatorClassName="bg-[#2563EB]" />
                </CardContent>
              </Card>
            </div>

            {/* Extracted Skills Chips */}
            <Card>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <CardTitle>Extracted Skills ({mapping.extractedSkills.length})</CardTitle>
                  <CardDescription>Skills identified from your submitted narrative and tool inventory</CardDescription>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => setEditModalOpen(true)}>
                    <Edit3 className="h-4 w-4" />
                    Edit Skills
                  </Button>
                  <Button
                    variant="accent"
                    size="sm"
                    onClick={handleConfirmMapping}
                    disabled={mapping.confirmed}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {mapping.confirmed ? 'Mapping Confirmed' : 'Confirm Mapping'}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {mapping.extractedSkills.map((skill) => (
                    <Badge key={skill} variant="navy" className="px-3 py-1 text-xs">
                      <Sparkles className="h-3 w-3 text-[#0D9488]" />
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Competency Mapping Table */}
            <Card>
              <CardHeader>
                <CardTitle>Competency Mapping Table (Demonstration Data)</CardTitle>
                <CardDescription>
                  Structured alignment between extracted work skills and demonstration qualification references
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                        <th className="px-4 py-3">Extracted Skill</th>
                        <th className="px-4 py-3">Matched Competency</th>
                        <th className="px-4 py-3">Qualification Reference</th>
                        <th className="px-4 py-3">Match Confidence</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {mapping.mappings.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3.5 font-semibold text-[#142B4A]">{item.extractedSkill}</td>
                          <td className="px-4 py-3.5 text-slate-700">{item.matchedCompetency}</td>
                          <td className="px-4 py-3.5">
                            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">
                              {item.qualificationReference} (Demo)
                            </span>
                          </td>
                          <td className="px-4 py-3.5 min-w-[140px]">
                            <div className="flex items-center gap-2">
                              <Progress
                                value={item.matchConfidence}
                                className="h-2 w-20"
                                indicatorClassName={cn(
                                  item.matchConfidence >= 85
                                    ? 'bg-[#0D9488]'
                                    : item.matchConfidence >= 75
                                    ? 'bg-[#2563EB]'
                                    : 'bg-amber-500'
                                )}
                              />
                              <span className="text-xs font-bold text-slate-700">{item.matchConfidence}%</span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <Badge
                              variant={
                                item.status === 'Confirmed'
                                  ? 'success'
                                  : item.status === 'Matched'
                                  ? 'teal'
                                  : 'warning'
                              }
                            >
                              {item.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <Button variant="ghost" size="sm" onClick={() => setDetailItem(item)}>
                              <Eye className="h-3.5 w-3.5" />
                              View Details
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Missing Competencies */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  Missing or Unverified Competencies
                </CardTitle>
                <CardDescription>
                  Areas where additional evidence or practical demonstration is recommended
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {mapping.missingCompetencies.length === 0 ? (
                  <p className="text-sm text-emerald-700 font-medium">
                    All core competencies in this demonstration Qualification Pack are covered!
                  </p>
                ) : (
                  mapping.missingCompetencies.map((gap) => (
                    <div
                      key={gap.name}
                      className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50/50 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#142B4A]">{gap.name}</p>
                        <p className="mt-0.5 text-xs text-slate-600">{gap.recommendation}</p>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => navigate('/worker/evidence')}>
                        Upload Evidence
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* View Mapping Details Modal */}
      <Modal
        open={!!detailItem}
        onClose={() => setDetailItem(null)}
        title={detailItem ? detailItem.extractedSkill : ''}
        description={detailItem ? `${detailItem.qualificationReference} (Demonstration Reference)` : ''}
      >
        {detailItem && (
          <div className="space-y-4 text-sm">
            <div>
              <p className="text-xs font-bold uppercase text-slate-500">Matched Competency</p>
              <p className="mt-1 font-semibold text-[#142B4A]">{detailItem.matchedCompetency}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-slate-500">AI Matching Rationale</p>
              <p className="mt-1 rounded-lg bg-slate-50 p-3 text-slate-700">{detailItem.rationale}</p>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
              <span className="text-xs font-semibold text-slate-600">Preliminary AI Confidence</span>
              <span className="text-base font-extrabold text-[#2563EB]">{detailItem.matchConfidence}%</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Reminder: AI confidence reflects textual similarity with demonstration qualification descriptors and is verified by an accredited human assessor.
            </p>
          </div>
        )}
      </Modal>

      {/* Edit Skills Modal */}
      <Modal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Mapped Skills"
        description="Add missing skills or remove inaccurate extractions before confirming"
      >
        {mapping && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={newSkillText}
                onChange={(e) => setNewSkillText(e.target.value)}
                placeholder="e.g., Inverter & UPS Installation"
              />
              <Button type="button" variant="secondary" onClick={handleAddCustomSkill}>
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>

            <div className="max-h-64 space-y-2 overflow-y-auto">
              {mapping.mappings.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 p-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#142B4A]">{m.extractedSkill}</p>
                    <p className="text-slate-500">{m.matchedCompetency}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(m.id, m.extractedSkill)}
                    className="rounded p-1 text-red-500 hover:bg-red-50"
                    title="Remove skill"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <Button variant="default" onClick={() => setEditModalOpen(false)}>Done</Button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};
