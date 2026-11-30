import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/utils/helpers';

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: React.ReactNode;
  accent?: 'navy' | 'royal' | 'teal' | 'amber' | 'emerald';
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  sublabel,
  icon,
  accent = 'royal',
  onClick,
}) => {
  const bgMap = {
    navy: 'bg-[#142B4A]/10 text-[#142B4A]',
    royal: 'bg-blue-50 text-[#2563EB]',
    teal: 'bg-teal-50 text-[#0D9488]',
    amber: 'bg-amber-50 text-amber-700',
    emerald: 'bg-emerald-50 text-emerald-700',
  };

  return (
    <Card
      onClick={onClick}
      className={cn(
        'transition-all',
        onClick && 'cursor-pointer hover:border-[#2563EB]/40 hover:shadow-elevated'
      )}
    >
      <CardContent className="p-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#142B4A]">{value}</p>
          {sublabel && <p className="mt-1 text-xs text-slate-500">{sublabel}</p>}
        </div>
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg', bgMap[accent])}>
          {icon}
        </div>
      </CardContent>
    </Card>
  );
};
