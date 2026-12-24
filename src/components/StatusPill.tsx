import React from 'react';
import type { TriagePriority } from '../types/hospital';

export const PriorityPill: React.FC<{ priority: TriagePriority }> = ({ priority }) => {
  const styles: Record<TriagePriority, string> = {
    P1: 'bg-[#ffe4e8] text-[#e11d48]',
    P2: 'bg-[#fef3c7] text-[#b45309]',
    P3: 'bg-[#dcfce7] text-[#15803d]',
  };

  return (
    <span
      className={`inline-flex min-w-9 items-center justify-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${styles[priority]}`}
    >
      {priority}
    </span>
  );
};

export const StatusPill: React.FC<{ status: string; withDot?: boolean }> = ({
  status,
  withDot = false,
}) => {
  const normalized = status.toLowerCase();

  let style = 'bg-slate-100 text-slate-600';
  let dotColor = 'bg-slate-400';

  if (
    normalized.includes('resuscitation') ||
    normalized.includes('critical') ||
    normalized.includes('abnormal')
  ) {
    style = 'bg-[#ffe4e8] text-[#e11d48]';
    dotColor = 'bg-[#e11d48]';
  } else if (
    normalized.includes('ct') ||
    normalized.includes('x-ray') ||
    normalized.includes('progress') ||
    normalized.includes('consultation') ||
    normalized.includes('scheduled')
  ) {
    style = 'bg-[#e0f2fe] text-[#0369a1]';
    dotColor = 'bg-[#0284c7]';
  } else if (
    normalized.includes('ortho') ||
    normalized.includes('pending') ||
    normalized.includes('observation')
  ) {
    style = 'bg-[#fef3c7] text-[#b45309]';
    dotColor = 'bg-[#d97706]';
  } else if (
    normalized.includes('treatment') ||
    normalized.includes('completed') ||
    normalized.includes('admitted') ||
    normalized.includes('follow-up') ||
    normalized.includes('available') ||
    normalized.includes('in use')
  ) {
    style = 'bg-[#dcfce7] text-[#15803d]';
    dotColor = 'bg-[#16a34a]';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-semibold whitespace-nowrap ${style}`}
    >
      {withDot && <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />}
      {status}
    </span>
  );
};
