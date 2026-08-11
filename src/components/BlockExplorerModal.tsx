import { Modal } from '@/components/ui/Modal';
import type { Transaction } from '@/types';
import { formatMoney, formatCrypto, formatDate, formatTime, shortHash, AED_TO_USD } from '@/lib/mock';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ArrowDownLeft, ArrowUpRight, Copy, ExternalLink, Hash, Box, Fuel, Clock, Wallet } from 'lucide-react';
import { useState } from 'react';

interface Props {
  tx: Transaction | null;
  open: boolean;
  onClose: () => void;
}

export function BlockExplorerModal({ tx, open, onClose }: Props) {
  const [copied, setCopied] = useState(false);
  if (!tx) return null;

  const copyHash = () => {
    navigator.clipboard?.writeText(tx.hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const Row = ({ icon: Icon, label, value, mono }: { icon: typeof Hash; label: string; value: string; mono?: boolean }) => (
    <div className="flex items-start gap-3 py-2.5">
      <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-slate-500 dark:text-slate-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
        <p className={`text-sm text-slate-900 dark:text-white font-medium break-all ${mono ? 'font-mono' : ''}`}>{value}</p>
      </div>
    </div>
  );

  return (
    <Modal open={open} onClose={onClose} title="Transaction Details" maxWidth="max-w-xl">
      {/* Block explorer header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center">
            <Box className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Arc Explorer</p>
            <p className="text-[11px] text-slate-500">Block #{tx.blockNumber.toLocaleString()}</p>
          </div>
        </div>
        <StatusBadge status={tx.status} />
      </div>

      {/* Hash */}
      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 mb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Transaction Hash</span>
          <button onClick={copyHash} className="text-xs text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 font-medium">
            {copied ? 'Copied!' : 'Copy'}
            <Copy className="w-3 h-3" />
          </button>
        </div>
        <p className="text-xs font-mono text-slate-900 dark:text-white break-all">{tx.hash}</p>
      </div>

      {/* Amount flow */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-brand-50 dark:bg-brand-500/10 rounded-xl p-3">
          <p className="text-xs text-brand-700 dark:text-brand-300 font-medium mb-1">You Sent</p>
          <p className="text-lg font-bold text-brand-900 dark:text-white">{formatMoney(tx.amountAed, 'AED')}</p>
          <p className="text-xs text-brand-600 dark:text-brand-400 font-mono">{formatCrypto(tx.amountUsdc)}</p>
        </div>
        <div className="bg-success-50 dark:bg-success-500/10 rounded-xl p-3">
          <p className="text-xs text-success-700 dark:text-success-300 font-medium mb-1">They Received</p>
          <p className="text-lg font-bold text-success-900 dark:text-white">{formatMoney(tx.amountReceived, tx.currency)}</p>
          <p className="text-xs text-success-600 dark:text-success-400">{tx.currency}</p>
        </div>
      </div>

      {/* Recipient */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3 mb-4">
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Recipient</p>
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center text-white text-sm font-bold">
            {tx.recipient.name.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{tx.recipient.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{tx.recipient.country} · {tx.recipient.method}</p>
          </div>
        </div>
        <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">{tx.recipient.accountLabel}</p>
          <p className="text-xs font-mono text-slate-700 dark:text-slate-300 break-all">{tx.recipient.accountValue}</p>
        </div>
      </div>

      {/* Detail rows */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        <Row icon={Clock} label="Timestamp" value={`${formatDate(tx.createdAt)} · ${formatTime(tx.createdAt)}`} />
        <Row icon={Wallet} label="From" value={shortHash(tx.fromWallet, 10, 8)} mono />
        <Row icon={Wallet} label="To" value={shortHash(tx.toWallet, 10, 8)} mono />
        <Row icon={Fuel} label="Gas Fee" value={`${tx.gasFeeUsdc.toFixed(4)} USDC`} mono />
        <Row icon={Hash} label="Network Fee" value={`${formatMoney(tx.feeAed, 'AED', 2)} (~${formatMoney(tx.feeAed * AED_TO_USD, 'USD', 2)})`} />
      </div>

      <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-400">
        <ExternalLink className="w-3 h-3" />
        <span>Simulated on Arc Testnet · For demo purposes</span>
      </div>
    </Modal>
  );
}
