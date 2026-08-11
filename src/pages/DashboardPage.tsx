import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, TrendingUp, Clock, PiggyBank, ArrowUpRight, ChevronRight, Wallet, Zap } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { BlockExplorerModal } from '@/components/BlockExplorerModal';
import { formatMoney, formatCrypto, timeAgo, shortHash, aedToUsdc } from '@/lib/mock';
import type { Transaction } from '@/types';

export function DashboardPage() {
  const navigate = useNavigate();
  const { user, transactions, aedBalance, monthlyStat } = useApp();
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  const recentTx = transactions.slice(0, 6);
  const usdcEquivalent = aedToUsdc(aedBalance);

  const stats = [
    {
      icon: TrendingUp,
      label: 'Sent this month',
      value: monthlyStat.totalSent,
      prefix: 'AED ',
      decimals: 0,
      color: 'brand',
    },
    {
      icon: Clock,
      label: 'Avg settlement',
      value: monthlyStat.avgSettlementSec,
      suffix: 's',
      decimals: 1,
      color: 'success',
    },
    {
      icon: PiggyBank,
      label: 'Saved vs banks',
      value: monthlyStat.feesSavedVsBanks,
      prefix: 'AED ',
      decimals: 0,
      color: 'amber',
    },
  ];

  const colorMap: Record<string, string> = {
    brand: 'bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400',
    success: 'bg-success-50 dark:bg-success-500/10 text-success-600 dark:text-success-400',
    amber: 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400',
  };

  if (loading) {
    return (
      <div className="p-5 sm:p-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="skeleton h-4 w-24 mb-2" />
            <div className="skeleton h-7 w-40" />
          </div>
          <div className="skeleton h-10 w-20 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
          <div className="lg:col-span-2 h-52 rounded-2xl skeleton" />
          <div className="grid grid-cols-1 gap-4">
            <div className="h-20 rounded-2xl skeleton" />
            <div className="h-20 rounded-2xl skeleton" />
            <div className="h-20 rounded-2xl skeleton" />
          </div>
        </div>
        <div className="rounded-2xl skeleton h-80" />
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Welcome back,</p>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{user?.name?.split(' ')[0] ?? 'User'}</h1>
        </div>
        <Button onClick={() => navigate('/app/send')} icon={<Send className="w-4 h-4" />} className="sm:hidden">
          Send
        </Button>
      </div>

      {/* Wallet card + stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        {/* Wallet balance card */}
        <div className="lg:col-span-2 relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 p-6 sm:p-8 text-white shadow-card-lg shadow-brand-600/20">
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-16 -left-10 w-48 h-48 rounded-full bg-success-500/20 blur-3xl" />

          <div className="relative">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-white/15 backdrop-blur flex items-center justify-center">
                  <Wallet className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm font-medium text-brand-100">Circle Wallet · Arc</span>
              </div>
              <span className="text-xs font-mono text-brand-200 bg-white/10 px-2.5 py-1.5 rounded-lg">
                {user ? shortHash(user.walletAddress, 6, 4) : ''}
              </span>
            </div>

            <p className="text-sm text-brand-100 mb-1">Available balance</p>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-sm font-medium text-brand-200">AED</span>
              <AnimatedNumber value={aedBalance} className="text-4xl sm:text-5xl font-bold tracking-tight tabular-nums" />
            </div>
            <div className="flex items-center gap-2 mt-2">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 backdrop-blur">
                <div className="w-4 h-4 rounded-full bg-success-400 flex items-center justify-center text-[8px] font-bold text-success-900">$</div>
                <span className="text-sm font-semibold text-white">{formatCrypto(usdcEquivalent, 'USDC')}</span>
              </div>
              <span className="text-xs text-brand-200">≈ USDC equivalent</span>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => navigate('/app/send')}
                className="inline-flex items-center justify-center gap-2 bg-white text-brand-700 font-semibold px-5 py-3 rounded-xl text-sm hover:bg-brand-50 transition-all shadow-sm hover:shadow-md"
              >
                <Send className="w-4 h-4" />
                Send Money
              </button>
              <button
                onClick={() => navigate('/app/payroll')}
                className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur text-white font-semibold px-5 py-3 rounded-xl text-sm hover:bg-white/15 transition-all border border-white/20"
              >
                <Zap className="w-4 h-4" fill="white" />
                Run Payroll
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4">
          {stats.map((s, i) => {
            const Icon = s.icon;
            return (
              <Card key={i} className="p-4 flex items-center gap-4">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${colorMap[s.color]}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
                  <p className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                    <AnimatedNumber value={s.value} prefix={s.prefix} suffix={s.suffix} decimals={s.decimals} />
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Recent transactions */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="font-semibold text-slate-900 dark:text-white">Recent transactions</h2>
          <button onClick={() => navigate('/app/history')} className="text-sm font-medium text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1">
            View all <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentTx.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
              <Send className="w-6 h-6 text-slate-400" />
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">No transactions yet</p>
            <p className="text-xs text-slate-400 mb-4">Send your first transfer to see it here.</p>
            <Button onClick={() => navigate('/app/send')} icon={<Send className="w-4 h-4" />} className="mx-auto">Send Money</Button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentTx.map((tx) => (
              <button
                key={tx.id}
                onClick={() => setSelectedTx(tx)}
                className="w-full flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left"
              >
                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg">{tx.recipient.country === 'Pakistan' ? '🇵🇰' : tx.recipient.country === 'India' ? '🇮🇳' : tx.recipient.country === 'Philippines' ? '🇵🇭' : tx.recipient.country === 'Egypt' ? '🇪🇬' : tx.recipient.country === 'Nigeria' ? '🇳🇬' : '🇧🇩'}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-slate-900 dark:text-white text-sm truncate">{tx.recipient.name}</p>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{timeAgo(tx.createdAt)} · {tx.currency}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-semibold text-slate-900 dark:text-white text-sm tabular-nums">{formatMoney(tx.amountAed, 'AED', 0)}</p>
                  <div className="mt-0.5"><StatusBadge status={tx.status} size="sm" /></div>
                </div>
              </button>
            ))}
          </div>
        )}
      </Card>

      <BlockExplorerModal tx={selectedTx} open={!!selectedTx} onClose={() => setSelectedTx(null)} />
    </div>
  );
}
