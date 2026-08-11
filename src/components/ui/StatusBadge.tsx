import type { TxStatus } from '@/types';
import { CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';

const config: Record<TxStatus, { label: string; classes: string; icon: typeof Clock }> = {
  completed: {
    label: 'Completed',
    classes: 'bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-400',
    icon: CheckCircle2,
  },
  processing: {
    label: 'Processing',
    classes: 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300',
    icon: Loader2,
  },
  pending: {
    label: 'Pending',
    classes: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
    icon: Clock,
  },
  failed: {
    label: 'Failed',
    classes: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',
    icon: XCircle,
  },
};

export function StatusBadge({ status, size = 'md' }: { status: TxStatus; size?: 'sm' | 'md' }) {
  const c = config[status];
  const Icon = c.icon;
  const spinning = status === 'processing';
  const pad = size === 'sm' ? 'px-2 py-0.5 text-xs gap-1' : 'px-2.5 py-1 text-xs gap-1.5';
  return (
    <span className={`inline-flex items-center font-semibold rounded-full ${c.classes} ${pad}`}>
      <Icon className={`w-3 h-3 ${spinning ? 'animate-spin' : ''}`} />
      {c.label}
    </span>
  );
}
