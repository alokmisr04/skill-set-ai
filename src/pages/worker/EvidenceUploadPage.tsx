import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FileText,
  Film,
  Image as ImageIcon,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Label, Select } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress, Modal } from '@/components/ui/progress-modal';
import { VerificationStatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { EvidenceCategory, EvidenceItem } from '@/types';
import { cn, formatDate } from '@/utils/helpers';

const CATEGORIES: EvidenceCategory[] = [
  'Practical Work',
  'Tools Used',
  'Completed Projects',
  'Experience Proof',
  'Safety Practices',
];

const ACCEPTED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/webm',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export const EvidenceUploadPage: React.FC = () => {
  const { state, getCurrentWorker, addWorkerEvidence, removeWorkerEvidence, addToast } = useApp();
  const worker = getCurrentWorker() ?? state.workers[0];

  const [category, setCategory] = useState<EvidenceCategory>('Practical Work');
  const [description, setDescription] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [uploadingProgress, setUploadingProgress] = useState<number | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [previewItem, setPreviewItem] = useState<EvidenceItem | null>(null);

  const processFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const validFiles: File[] = [];
    Array.from(files).forEach((file) => {
      const extOk = /\.(jpe?g|png|webp|mp4|webm|pdf|docx?)$/i.test(file.name);
      if (!ACCEPTED_TYPES.includes(file.type) && !extOk) {
        addToast({
          title: `Unsupported file type: ${file.name}`,
          description: 'Upload JPG, PNG, WEBP images, MP4/WEBM videos, or PDF/DOC documents.',
          variant: 'error',
        });
        return;
      }
      if (file.size > 25 * 1024 * 1024) {
        addToast({ title: `File too large: ${file.name}`, description: 'Max 25 MB per file.', variant: 'error' });
        return;
      }
      validFiles.push(file);
    });

    if (validFiles.length === 0) return;

    // Simulate upload progress indicator
    setUploadingProgress(20);
    setTimeout(() => setUploadingProgress(65), 250);
    setTimeout(() => {
      setUploadingProgress(100);
      validFiles.forEach((file) => {
        const isImg = file.type.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(file.name);
        const isVid = file.type.startsWith('video/') || /\.(mp4|webm)$/i.test(file.name);
        const fileType = isImg ? 'image' : isVid ? 'video' : 'document';
        const previewUrl = isImg || isVid ? URL.createObjectURL(file) : undefined;
        addWorkerEvidence(worker.id, {
          fileName: file.name,
          fileType,
          mimeType: file.type || 'application/octet-stream',
          fileSizeLabel:
            file.size > 1024 * 1024
              ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
              : `${Math.max(1, Math.round(file.size / 1024))} KB`,
          category,
          verificationStatus: 'Pending Review',
          previewUrl,
          description: description.trim() || `Uploaded under ${category}`,
        });
      });
      setDescription('');
      setTimeout(() => setUploadingProgress(null), 400);
    }, 650);
  };

  const filteredEvidence =
    filterCategory === 'All'
      ? worker.evidence
      : worker.evidence.filter((e) => e.category === filterCategory);

  return (
    <DashboardLayout
      title="Evidence Upload & Portfolio"
      subtitle="Upload work photos, practical demonstration videos, tools, and experience proof"
    >
      <div className="space-y-6">
        {/* Upload Card */}
        <Card>
          <CardHeader>
            <CardTitle>Add New Evidence</CardTitle>
            <CardDescription>
              Supported formats: JPG, PNG, WEBP, MP4, WEBM, PDF, DOC/DOCX (Max 25 MB)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="evidenceCategory">Evidence Category</Label>
                <Select
                  id="evidenceCategory"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as EvidenceCategory)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="evidenceDesc">Brief Description (Optional)</Label>
                <Input
                  id="evidenceDesc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., 8-way MCB board installation at residential site"
                />
              </div>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                processFiles(e.dataTransfer.files);
              }}
              className={cn(
                'flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors',
                dragActive
                  ? 'border-[#2563EB] bg-blue-50/70'
                  : 'border-slate-300 bg-slate-50/60 hover:border-[#2563EB]/60'
              )}
            >
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#2563EB] shadow-sm">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="text-sm font-bold text-[#142B4A]">
                Drag and drop evidence files here, or browse from device
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Selected category: <span className="font-semibold text-[#0D9488]">{category}</span>
              </p>
              <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#142B4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D3D68]">
                <span>Choose Files</span>
                <input
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.webp,.mp4,.webm,.pdf,.doc,.docx"
                  onChange={(e) => {
                    processFiles(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </label>
            </div>

            {uploadingProgress !== null && (
              <div className="space-y-1.5 rounded-lg border border-blue-200 bg-blue-50/60 p-3">
                <div className="flex justify-between text-xs font-semibold text-[#142B4A]">
                  <span>Validating &amp; staging evidence locally...</span>
                  <span>{uploadingProgress}%</span>
                </div>
                <Progress value={uploadingProgress} indicatorClassName="bg-[#0D9488]" />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Evidence Gallery */}
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Uploaded Evidence Gallery ({filteredEvidence.length})</CardTitle>
              <CardDescription>Click any item to preview media or inspect assessor verification notes</CardDescription>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['All', ...CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCategory(cat)}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                    filterCategory === cat
                      ? 'bg-[#142B4A] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            {filteredEvidence.length === 0 ? (
              <EmptyState
                title="No evidence found for this filter"
                description="Upload photographs, practical videos, or experience letters to support your RPL assessment."
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredEvidence.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card"
                  >
                    {/* Thumbnail */}
                    <div
                      onClick={() => setPreviewItem(item)}
                      className="relative flex h-44 cursor-pointer items-center justify-center bg-slate-100 overflow-hidden group"
                    >
                      {item.previewUrl ? (
                        item.fileType === 'video' && item.mimeType === 'video/mp4' && !item.previewUrl.startsWith('data:image/svg') ? (
                          <video src={item.previewUrl} className="h-full w-full object-cover" />
                        ) : (
                          <img
                            src={item.previewUrl}
                            alt={item.fileName}
                            className="h-full w-full object-cover transition-transform group-hover:scale-105"
                          />
                        )
                      ) : (
                        <div className="flex flex-col items-center gap-2 text-slate-500">
                          <FileText className="h-10 w-10 text-[#142B4A]" />
                          <span className="text-xs font-semibold">Document Proof</span>
                        </div>
                      )}
                      <div className="absolute top-2.5 left-2.5">
                        <Badge variant="navy" className="bg-white/90">
                          {item.fileType === 'image' && <ImageIcon className="h-3 w-3" />}
                          {item.fileType === 'video' && <Film className="h-3 w-3" />}
                          {item.fileType === 'document' && <FileText className="h-3 w-3" />}
                          {item.fileType.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-900/0 opacity-0 transition-all group-hover:bg-slate-900/30 group-hover:opacity-100">
                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#142B4A] shadow">
                          <Eye className="h-3.5 w-3.5" /> Preview
                        </span>
                      </div>
                    </div>

                    {/* Meta */}
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate text-sm font-bold text-[#142B4A]" title={item.fileName}>
                            {item.fileName}
                          </p>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <Badge variant="teal">{item.category}</Badge>
                          <VerificationStatusBadge status={item.verificationStatus} />
                        </div>
                        {item.description && (
                          <p className="mt-2 text-xs text-slate-600 line-clamp-2">{item.description}</p>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                        <span>{formatDate(item.uploadedAt)} • {item.fileSizeLabel}</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setPreviewItem(item)}
                            className="rounded p-1 text-[#2563EB] hover:bg-blue-50"
                            title="Preview"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeWorkerEvidence(worker.id, item.id)}
                            className="rounded p-1 text-red-500 hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Preview Modal */}
      <Modal
        open={!!previewItem}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.fileName ?? ''}
        description={previewItem ? `${previewItem.category} • Uploaded ${formatDate(previewItem.uploadedAt)}` : ''}
        maxWidth="max-w-2xl"
      >
        {previewItem && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center min-h-[240px]">
              {previewItem.previewUrl ? (
                previewItem.fileType === 'video' && !previewItem.previewUrl.startsWith('data:image/svg') ? (
                  <video src={previewItem.previewUrl} controls className="max-h-96 w-full" />
                ) : (
                  <img src={previewItem.previewUrl} alt={previewItem.fileName} className="max-h-96 w-full object-contain" />
                )
              ) : (
                <div className="p-10 text-center">
                  <FileText className="mx-auto h-12 w-12 text-[#142B4A]" />
                  <p className="mt-2 text-sm font-bold text-[#142B4A]">{previewItem.fileName}</p>
                  <p className="mt-1 text-xs text-slate-500">Document preview placeholder ({previewItem.mimeType})</p>
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-500">Status:</span>
                <VerificationStatusBadge status={previewItem.verificationStatus} />
              </div>
              <span className="text-slate-500">Size: {previewItem.fileSizeLabel}</span>
            </div>
            {previewItem.description && (
              <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700">{previewItem.description}</p>
            )}
            {previewItem.assessorNote && (
              <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
                <div>
                  <span className="font-bold">Assessor Note:</span> {previewItem.assessorNote}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};
