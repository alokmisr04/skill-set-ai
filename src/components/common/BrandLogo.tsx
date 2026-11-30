import React from 'react';
import { Award } from 'lucide-react';
import { cn } from '@/utils/helpers';

export const BrandLogo: React.FC<{ light?: boolean; compact?: boolean; className?: string }> = ({
  light = false,
  compact = false,
  className,
}) => {
  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      <div
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg shadow-sm',
          light ? 'bg-white text-[#142B4A]' : 'bg-[#142B4A] text-white'
        )}
      >
        <Award className="h-5 w-5 text-[#0D9488]" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className={cn('text-base font-extrabold tracking-tight', light ? 'text-white' : 'text-[#142B4A]')}>
            SkillSet <span className="text-[#0D9488]">AI</span>
          </div>
          <div className={cn('text-[10px] font-medium uppercase tracking-wider', light ? 'text-slate-300' : 'text-slate-500')}>
            RPL Platform • SIH26242
          </div>
        </div>
      )}
    </div>
  );
};
