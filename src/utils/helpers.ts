import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { RubricScore } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const RUBRIC_LABELS: Record<RubricScore, { label: string; short: string; color: string }> = {
  0: { label: '0 — Not Demonstrated', short: 'Not Demonstrated', color: 'bg-slate-100 text-slate-700 border-slate-300' },
  1: { label: '1 — Beginner', short: 'Beginner', color: 'bg-red-50 text-red-700 border-red-200' },
  2: { label: '2 — Developing', short: 'Developing', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  3: { label: '3 — Competent', short: 'Competent', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  4: { label: '4 — Highly Competent', short: 'Highly Competent', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi NCR',
  'Gujarat',
  'Haryana',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export const LANGUAGES = [
  'English',
  'Hindi (हिन्दी)',
  'Marathi (मराठी)',
  'Tamil (தமிழ்)',
  'Telugu (తెలుగు)',
  'Bengali (বাংলা)',
  'Gujarati (ગુજરાતી)',
  'Kannada (ಕನ್ನಡ)',
];

export function calculateAssessmentPercentage(scores: (RubricScore | null)[], maxPerTask = 4): number {
  const valid = scores.filter((s): s is RubricScore => s !== null);
  if (valid.length === 0) return 0;
  const total = valid.reduce<number>((sum, s) => sum + s, 0);
  const max = scores.length * maxPerTask;
  return Math.round((total / max) * 100);
}

export function formatDate(isoOrString: string): string {
  try {
    const d = new Date(isoOrString);
    if (Number.isNaN(d.getTime())) return isoOrString;
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return isoOrString;
  }
}
