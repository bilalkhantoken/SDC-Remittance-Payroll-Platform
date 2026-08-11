import { useState, useMemo } from 'react';
import { Search, ArrowUpRight, ArrowDownLeft, History } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { BlockExplorerModal } from '@/components/BlockExplorerModal';
import { formatMoney, formatCrypto, timeAgo } from '@/lib/mock';
import type { Transaction, TxStatus } from '@/types';

const COUNTRY_FLAGS: Record<string, string> = {
  Pakistan: '🇵🇰', India: '🇮🇳', Philippines: '🇵🇭', Egypt: '🇪🇬', Nigeria: '🇳🇬', Bangladesh: '🇧🇩',
};

const FILTERS: { key: TxStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'completed', label: 'Completed' },
  { key: 'processing', label: 'Processing' },
  { key: 'failed', label: 'Failed' },
];

export function HistoryPage() {
  const { transactions } = useApp();
  const [filter, setFilter] = useState<TxStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Transaction | null>(null);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (filter !== 'all' && t.status !== filter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          t.recipient.name.toLowerCase().includes(q) ||
          t.currency.toLowerCase().includes(q) ||
          t.recipient.country.toLowerCase().includes(q) ||
          t.hash.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [transactions, filter, search]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: transactions.length, completed: 0, processing: 0, pending: 0, failed: 0 };
    transactions.forEach((t) => c[t.status]++);
    return c;
  }, [transactions]);

  return (
    <div className="p-5 sm:p-8 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Transaction History</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">All your transfers, searchable and filterable.</p>
      </div>

      {/* Search + filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, country, currency, or hash…"
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus-ring"
          />
        </div>
      </div>

      <div className="flex gap-2 mb-5 overflow-x-auto no-scrollbar">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              filter === f.key
                ? 'bg-brand-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300'
            }`}
          >
            {f.label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${filter === f.key ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-800'}`}>
              {counts[f.key]}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <Card className="p-12 text-center">
          {transactions.length === 0 ? (
            <>
              <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
                <History className="w-6 h-6 text-slate-400" />
              </div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">No transactions yet</p>
              <p className="text-xs text-slate-400">Your transfer history will appear here once you send your first payment.</p>
            </>
          ) : (
            <p className="text-sm text-slate-500">No transactions match your filters.</p>
          )}
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Recipient</th>
                  <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden sm:table-cell">Amount</th>
                  <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden md:table-cell">Received</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden lg:table-cell">Date</th>
                  <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((tx) => (
                  <tr
                    key={tx.id}
                    onClick={() => setSelected(tx)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-base flex-shrink-0">
                          {COUNTRY_FLAGS[tx.recipient.country] ?? '🌍'}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{tx.recipient.name}</p>
                          <p className="text-xs text-slate-500">{tx.recipient.country} · {tx.currency}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right hidden sm:table-cell">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">{formatMoney(tx.amountAed, 'AED', 0)}</p>
                      <p className="text-xs text-slate-400 tabular-nums">{formatCrypto(tx.amountUsdc)}</p>
                    </td>
                    <td className="px-4 py-3.5 text-right hidden md:table-cell">
                      <p className="text-sm font-semibold text-success-600 dark:text-success-400 tabular-nums">{formatMoney(tx.amountReceived, tx.currency, 0)}</p>
                    </td>
                    <td className="px-4 py-3.5 hidden lg:table-cell">
                      <p className="text-sm text-slate-600 dark:text-slate-300">{timeAgo(tx.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <StatusBadge status={tx.status} size="sm" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <BlockExplorerModal tx={selected} open={!!selected} onClose={() => setSelected(null)} />
    </div>
  );
}
