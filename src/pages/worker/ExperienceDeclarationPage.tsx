import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FileCheck2, Plus, Save, Send, Sparkles, UploadCloud, X } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { INDIAN_STATES, LANGUAGES } from '@/utils/helpers';
import { SUPPORTED_TRADES } from '@/data/mockQualifications';
import { EvidenceCategory, TradeName } from '@/types';

const expSchema = z.object({
  fullName: z.string().min(3, 'Full name is required'),
  age: z.coerce.number().min(16, 'Age must be at least 16').max(80, 'Enter a valid age'),
  gender: z.string().optional(),
  state: z.string().min(2),
  district: z.string().min(2, 'District is required'),
  preferredLanguage: z.string().min(2),
  primaryTrade: z.string().min(2),
  yearsOfExperience: z.coerce.number().min(0).max(60),
  currentOccupation: z.string().min(2, 'Current occupation is required'),
  previousEmployment: z.string().optional(),
  workType: z.enum(['Residential', 'Commercial', 'Industrial', 'Self-Employed', 'Mixed']),
  trainingHistory: z.string().optional(),
  narrative: z
    .string()
    .min(25, 'Please write at least 25 characters describing your tasks and hands-on skills'),
});

type ExpFormValues = z.infer<typeof expSchema>;

export const ExperienceDeclarationPage: React.FC = () => {
  const { state, getCurrentWorker, saveWorkerExperience, addWorkerEvidence, addToast } = useApp();
  const navigate = useNavigate();
  const worker = getCurrentWorker() ?? state.workers[0];

  const [skills, setSkills] = useState<string[]>(worker.experience.skillsPossessed);
  const [skillInput, setSkillInput] = useState('');
  const [tools, setTools] = useState<string[]>(worker.experience.toolsUsed);
  const [toolInput, setToolInput] = useState('');
  const [uploadCategory, setUploadCategory] = useState<EvidenceCategory>('Experience Proof');

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<ExpFormValues>({
    resolver: zodResolver(expSchema),
    defaultValues: {
      fullName: worker.experience.fullName,
      age: worker.experience.age,
      gender: worker.experience.gender ?? '',
      state: worker.experience.state,
      district: worker.experience.district,
      preferredLanguage: worker.experience.preferredLanguage,
      primaryTrade: worker.experience.primaryTrade,
      yearsOfExperience: worker.experience.yearsOfExperience,
      currentOccupation: worker.experience.currentOccupation,
      previousEmployment: worker.experience.previousEmployment,
      workType: worker.experience.workType,
      trainingHistory: worker.experience.trainingHistory,
      narrative: worker.experience.narrative,
    },
  });

  const addSkill = () => {
    const val = skillInput.trim();
    if (!val || skills.includes(val)) return;
    setSkills((p) => [...p, val]);
    setSkillInput('');
  };

  const addTool = () => {
    const val = toolInput.trim();
    if (!val || tools.includes(val)) return;
    setTools((p) => [...p, val]);
    setToolInput('');
  };

  const handleSaveDraft = () => {
    const v = getValues();
    saveWorkerExperience(
      worker.id,
      {
        fullName: v.fullName,
        age: Number(v.age) || 28,
        gender: v.gender,
        state: v.state,
        district: v.district,
        preferredLanguage: v.preferredLanguage,
        primaryTrade: v.primaryTrade as TradeName,
        yearsOfExperience: Number(v.yearsOfExperience) || 0,
        currentOccupation: v.currentOccupation,
        previousEmployment: v.previousEmployment ?? '',
        workType: v.workType,
        skillsPossessed: skills,
        toolsUsed: tools,
        trainingHistory: v.trainingHistory ?? '',
        narrative: v.narrative,
        isDraft: true,
      },
      true
    );
  };

  const onSubmitExperience = (v: ExpFormValues) => {
    saveWorkerExperience(
      worker.id,
      {
        fullName: v.fullName,
        age: v.age,
        gender: v.gender,
        state: v.state,
        district: v.district,
        preferredLanguage: v.preferredLanguage,
        primaryTrade: v.primaryTrade as TradeName,
        yearsOfExperience: v.yearsOfExperience,
        currentOccupation: v.currentOccupation,
        previousEmployment: v.previousEmployment ?? '',
        workType: v.workType,
        skillsPossessed: skills,
        toolsUsed: tools,
        trainingHistory: v.trainingHistory ?? '',
        narrative: v.narrative,
        isDraft: false,
      },
      false
    );
    navigate('/worker/ai-mapping');
  };

  const handleInlineFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');
      const fileType = isImage ? 'image' : isVideo ? 'video' : 'document';
      const previewUrl = isImage || isVideo ? URL.createObjectURL(file) : undefined;
      addWorkerEvidence(worker.id, {
        fileName: file.name,
        fileType,
        mimeType: file.type || 'application/octet-stream',
        fileSizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        category: uploadCategory,
        verificationStatus: 'Pending Review',
        previewUrl,
        description: 'Uploaded from Experience Declaration form',
      });
    });
    e.target.value = '';
  };

  const fillSampleNarrative = () => {
    setValue(
      'narrative',
      'I have worked as an electrician for 10 years. I can install house wiring, repair switchboards, connect MCBs, identify electrical faults and perform electrical maintenance.'
    );
    addToast({ title: 'Sample Electrician narrative inserted', variant: 'info' });
  };

  return (
    <DashboardLayout
      title="Declare Experience & Profile"
      subtitle="Document your practical work history, tools, and supporting evidence for AI competency mapping"
    >
      <form onSubmit={handleSubmit(onSubmitExperience)} className="space-y-6">
        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Demographic and regional language details</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" {...register('fullName')} />
              {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>}
            </div>

            <div>
              <Label htmlFor="age">Age</Label>
              <Input id="age" type="number" {...register('age')} />
              {errors.age && <p className="mt-1 text-xs text-red-600">{errors.age.message}</p>}
            </div>

            <div>
              <Label htmlFor="gender">Gender (Optional)</Label>
              <Select id="gender" {...register('gender')}>
                <option value="">Prefer not to say</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="state">State</Label>
              <Select id="state" {...register('state')}>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </div>

            <div>
              <Label htmlFor="district">District</Label>
              <Input id="district" {...register('district')} />
              {errors.district && <p className="mt-1 text-xs text-red-600">{errors.district.message}</p>}
            </div>

            <div>
              <Label htmlFor="preferredLanguage">Preferred Language</Label>
              <Select id="preferredLanguage" {...register('preferredLanguage')}>
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Professional Information */}
        <Card>
          <CardHeader>
            <CardTitle>Professional Information</CardTitle>
            <CardDescription>Trade experience, occupation, skills, and tools handled</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <Label htmlFor="primaryTrade">Primary Trade</Label>
                <Select id="primaryTrade" {...register('primaryTrade')}>
                  {SUPPORTED_TRADES.map((t) => (
                    <option key={t.id} value={t.name}>{t.name}</option>
                  ))}
                </Select>
              </div>

              <div>
                <Label htmlFor="yearsOfExperience">Years of Experience</Label>
                <Input id="yearsOfExperience" type="number" {...register('yearsOfExperience')} />
              </div>

              <div>
                <Label htmlFor="workType">Type of Work</Label>
                <Select id="workType" {...register('workType')}>
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Industrial">Industrial</option>
                  <option value="Self-Employed">Self-Employed</option>
                  <option value="Mixed">Mixed (Residential &amp; Commercial)</option>
                </Select>
              </div>

              <div className="sm:col-span-2 lg:col-span-1">
                <Label htmlFor="currentOccupation">Current Occupation</Label>
                <Input id="currentOccupation" placeholder="e.g., Independent Electrician" {...register('currentOccupation')} />
                {errors.currentOccupation && (
                  <p className="mt-1 text-xs text-red-600">{errors.currentOccupation.message}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="previousEmployment">Previous Employment / Contractor Reference</Label>
                <Input
                  id="previousEmployment"
                  placeholder="e.g., Shree Balaji Electrical Contractors (2016–2021)"
                  {...register('previousEmployment')}
                />
              </div>
            </div>

            {/* Skills & Tools Tag Inputs */}
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <Label>Skills Possessed</Label>
                <div className="flex gap-2">
                  <Input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    placeholder="Add a skill (e.g., MCB Wiring)"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                  />
                  <Button type="button" variant="outline" onClick={addSkill}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {skills.map((s) => (
                    <Badge key={s} variant="royal" className="pr-1.5">
                      {s}
                      <button
                        type="button"
                        onClick={() => setSkills((p) => p.filter((x) => x !== s))}
                        className="ml-1 rounded-full hover:bg-blue-200 p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label>Tools and Equipment Used</Label>
                <div className="flex gap-2">
                  <Input
                    value={toolInput}
                    onChange={(e) => setToolInput(e.target.value)}
                    placeholder="Add a tool (e.g., Clamp Meter)"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTool();
                      }
                    }}
                  />
                  <Button type="button" variant="outline" onClick={addTool}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {tools.map((t) => (
                    <Badge key={t} variant="teal" className="pr-1.5">
                      {t}
                      <button
                        type="button"
                        onClick={() => setTools((p) => p.filter((x) => x !== t))}
                        className="ml-1 rounded-full hover:bg-teal-200 p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="trainingHistory">Training History (Formal / Informal Apprenticeship)</Label>
              <Input
                id="trainingHistory"
                placeholder="e.g., 4 years on-the-job apprenticeship with senior electrician"
                {...register('trainingHistory')}
              />
            </div>

            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="narrative" className="mb-0">
                  Describe your work experience and the tasks you can perform.
                </Label>
                <button
                  type="button"
                  onClick={fillSampleNarrative}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Use Sample Electrician Description
                </button>
              </div>
              <Textarea
                id="narrative"
                rows={5}
                placeholder="I have worked as an electrician for 10 years. I can install house wiring, repair switchboards, connect MCBs, identify electrical faults and perform electrical maintenance."
                {...register('narrative')}
              />
              {errors.narrative && <p className="mt-1 text-xs text-red-600">{errors.narrative.message}</p>}
            </div>
          </CardContent>
        </Card>

        {/* Supporting Media Upload */}
        <Card>
          <CardHeader>
            <CardTitle>Supporting Work Proofs &amp; Documents</CardTitle>
            <CardDescription>
              Upload work photographs, experience certificates, videos, or supporting documents ({worker.evidence.length} files linked)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3 items-end">
              <div>
                <Label>Document / Media Category</Label>
                <Select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value as EvidenceCategory)}
                >
                  <option value="Practical Work">Work Photographs (Practical Work)</option>
                  <option value="Experience Proof">Experience Certificates</option>
                  <option value="Completed Projects">Completed Projects (Photos / Videos)</option>
                  <option value="Tools Used">Tools Used</option>
                  <option value="Safety Practices">Safety Practices</option>
                </Select>
              </div>
              <div className="sm:col-span-2">
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm font-semibold text-[#142B4A] hover:border-[#2563EB] hover:bg-blue-50/40">
                  <UploadCloud className="h-5 w-5 text-[#2563EB]" />
                  <span>Select Photos, Videos, or Certificates to Attach</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*,video/*,.pdf,.doc,.docx"
                    onChange={handleInlineFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {worker.evidence.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {worker.evidence.slice(0, 6).map((ev) => (
                  <div
                    key={ev.id}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  >
                    <FileCheck2 className="h-3.5 w-3.5 text-[#0D9488]" />
                    <span className="font-medium text-slate-700">{ev.fileName}</span>
                    <Badge variant="default">{ev.category}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={handleSaveDraft}>
            <Save className="h-4 w-4" />
            Save Draft
          </Button>
          <Button type="submit" variant="secondary">
            <Send className="h-4 w-4" />
            Submit Experience &amp; Run AI Mapping
          </Button>
        </div>
      </form>
    </DashboardLayout>
  );
};
