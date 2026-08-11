import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Plus, Trash2, Play, Download, Check, Loader2, Zap, FileSpreadsheet, ArrowRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { CURRENCIES, getCurrency, formatMoney, formatCrypto, aedToUsdc, usdcToCurrency, randomTxHash, shortHash, TOTAL_FEE_AED } from '@/lib/mock';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { PayrollItem } from '@/types';

const COUNTRY_FLAGS: Record<string, string> = {
  Pakistan: '🇵🇰', India: '🇮🇳', Philippines: '🇵🇭', Egypt: '🇪🇬', Nigeria: '🇳🇬', Bangladesh: '🇧🇩',
};

const SAMPLE_PAYROLL: Omit<PayrollItem, 'id' | 'status' | 'hash'>[] = [
  { name: 'Imran Khan', country: 'Pakistan', currency: 'PKR', amountAed: 3500 },
  { name: 'Priya Sharma', country: 'India', currency: 'INR', amountAed: 4200 },
  { name: 'Maria Santos', country: 'Philippines', currency: 'PHP', amountAed: 2800 },
  { name: 'Ahmed Hassan', country: 'Egypt', currency: 'EGP', amountAed: 5000 },
  { name: 'Rahim Ahmed', country: 'Bangladesh', currency: 'BDT', amountAed: 2200 },
];

export function PayrollPage() {
  const navigate = useNavigate();
  const { setPayroll, updatePayrollItem, payrollItems, addTransaction, createTransaction, deductBalance } = useApp();
  const [items, setItems] = useState<PayrollItem[]>([]);
  const [processing, setProcessing] = useState(false);
  const [completed, setCompleted] = useState(0);
  const [showReport, setShowReport] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => timersRef.current.forEach(clearTimeout);
  }, []);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: 'p_' + Math.random().toString(36).slice(2, 8), name: '', country: 'Pakistan', currency: 'PKR', amountAed: 1000, status: 'pending' },
    ]);
  };

  const loadSample = () => {
    setItems(
      SAMPLE_PAYROLL.map((s) => ({
        ...s,
        id: 'p_' + Math.random().toString(36).slice(2, 8),
        status: 'pending' as const,
      })),
    );
  };

  const updateItem = (id: string, patch: Partial<PayrollItem>) => {
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((p) => p.id !== id));
  };

  const totalAmount = items.reduce((s, p) => s + p.amountAed, 0);
  const totalUsdc = aedToUsdc(totalAmount);
  const totalFees = items.length * TOTAL_FEE_AED;
  const validItems = items.filter((p) => p.name.trim() && p.amountAed > 0);
  const estArrival = validItems.length === 0 ? '—' : '~10 sec each';

  const processPayroll = () => {
    if (validItems.length === 0) return;
    const toProcess = validItems.map((p) => ({ ...p, status: 'processing' as const }));
    setItems(toProcess);
    setPayroll(toProcess);
    setProcessing(true);
    setCompleted(0);

    // Process each item sequentially
    let done = 0;
    toProcess.forEach((item, idx) => {
      const tx = createTransaction({
        amountAed: item.amountAed,
        currency: item.currency,
        recipient: {
          name: item.name,
          country: item.country,
          method: 'Bank Transfer',
          accountLabel: 'IBAN',
          accountValue: 'Auto-generated for payroll',
        },
        type: 'payroll',
      });
      addTransaction(tx);
      deductBalance(item.amountAed);

      const t1 = setTimeout(() => {
        const hash = randomTxHash();
        updateItem(item.id, { status: 'completed', hash });
        updatePayrollItem(item.id, 'completed', hash);
        done++;
        setCompleted(done);
        if (done === toProcess.length) {
          setTimeout(() => {
            setProcessing(false);
            setShowReport(true);
          }, 500);
        }
      }, 1000 + idx * 1400);
      timersRef.current.push(t1);
    });
  };

  const reset = () => {
    setItems([]);
    setCompleted(0);
    setShowReport(false);
    setProcessing(false);
  };

  const downloadReport = () => {
    const rows = [
      ['Name', 'Country', 'Currency', 'Amount (AED)', 'USDC Equivalent', 'Fee (AED)', 'Status', 'Tx Hash'],
      ...validItems.map((p) => [
        p.name,
        p.country,
        p.currency,
        p.amountAed.toFixed(2),
        aedToUsdc(p.amountAed).toFixed(2),
        TOTAL_FEE_AED.toFixed(2),
        p.status,
        p.hash ?? '—',
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'payarc-payroll-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-5 sm:p-8 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Batch Payroll</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Pay multiple contractors or employees in one batch — settled in USDC, delivered in local currency.</p>
      </div>

      {/* Summary cards */}
      {items.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <Card className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Recipients</p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">{items.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Total cost</p>
            <p className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">{formatMoney(totalAmount + totalFees, 'AED', 0)}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Total fees</p>
            <p className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">{formatMoney(totalFees, 'AED', 2)}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Est. arrival</p>
            <p className="text-xl font-bold text-success-600 dark:text-success-400">{estArrival}</p>
          </Card>
        </div>
      )}

      {/* Processing progress bar */}
      {processing && (
        <Card className="p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-brand-500 animate-spin" />
              <span className="text-sm font-semibold text-slate-900 dark:text-white">Processing payroll…</span>
            </div>
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300 tabular-nums">{completed} of {items.length}</span>
          </div>
          <div className="bg-slate-200 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-brand-500 to-success-500 rounded-full transition-all duration-500"
              style={{ width: `${items.length ? (completed / items.length) * 100 : 0}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-2">Each payment settles on Arc in ~10 seconds. No batch delays.</p>

          {/* Live completed payments list */}
          {completed > 0 && (
            <div className="mt-4 space-y-2 max-h-48 overflow-y-auto scrollbar-thin">
              {items.filter((p) => p.status === 'completed').map((item) => (
                <div key={item.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 animate-fade-in">
                  <div className="w-6 h-6 rounded-full bg-success-500 flex items-center justify-center flex-shrink-0">
                    <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                  </div>
                  <span className="text-lg flex-shrink-0">{COUNTRY_FLAGS[item.country]}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{item.name}</p>
                    <p className="text-xs text-slate-500 font-mono truncate">{item.hash ? shortHash(item.hash, 10, 6) : ''}</p>
                  </div>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums flex-shrink-0">{formatMoney(item.amountAed, 'AED', 0)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Items list */}
      {items.length === 0 && !showReport ? (
        <Card className="p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center mx-auto mb-4">
            <Users className="w-7 h-7 text-brand-600 dark:text-brand-400" />
          </div>
          <h3 className="font-semibold text-slate-900 dark:text-white mb-1">No payroll items yet</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-5 max-w-sm mx-auto">Add recipients manually or load a sample batch to see how batch USDC payroll works.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={addItem} icon={<Plus className="w-4 h-4" />}>Add recipient</Button>
            <Button variant="secondary" onClick={loadSample} icon={<FileSpreadsheet className="w-4 h-4" />}>Load sample batch</Button>
          </div>
        </Card>
      ) : (
        !showReport && (
          <>
            <Card className="overflow-hidden mb-4">
              <div className="overflow-x-auto scrollbar-thin">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                      <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-4 py-3">Name</th>
                      <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-4 py-3 hidden sm:table-cell">Country</th>
                      <th className="text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-4 py-3">Amount (AED)</th>
                      <th className="text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-4 py-3 hidden md:table-cell">Receives</th>
                      <th className="text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-4 py-3">Status</th>
                      <th className="px-4 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {items.map((item) => {
                      const receives = usdcToCurrency(aedToUsdc(item.amountAed), item.currency);
                      return (
                        <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                          <td className="px-4 py-3">
                            {processing || item.status === 'completed' ? (
                              <span className="text-sm font-medium text-slate-900 dark:text-white">{item.name}</span>
                            ) : (
                              <input
                                type="text"
                                value={item.name}
                                onChange={(e) => updateItem(item.id, { name: e.target.value })}
                                placeholder="Name"
                                className="w-full h-9 px-2 rounded-lg bg-transparent border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus-ring"
                              />
                            )}
                          </td>
                          <td className="px-4 py-3 hidden sm:table-cell">
                            {processing || item.status === 'completed' ? (
                              <span className="text-sm text-slate-600 dark:text-slate-300">{COUNTRY_FLAGS[item.country]} {item.country}</span>
                            ) : (
                              <select
                                value={item.country}
                                onChange={(e) => {
                                  const cur = CURRENCIES.find((c) => c.country === e.target.value);
                                  updateItem(item.id, { country: e.target.value, currency: cur?.code ?? item.currency });
                                }}
                                className="h-9 px-2 rounded-lg bg-transparent border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus-ring"
                              >
                                {CURRENCIES.map((c) => (
                                  <option key={c.code} value={c.country}>{c.flag} {c.code}</option>
                                ))}
                              </select>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {processing || item.status === 'completed' ? (
                              <span className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">{formatMoney(item.amountAed, 'AED', 0)}</span>
                            ) : (
                              <input
                                type="number"
                                value={item.amountAed}
                                onChange={(e) => updateItem(item.id, { amountAed: parseFloat(e.target.value) || 0 })}
                                className="w-24 h-9 px-2 rounded-lg bg-transparent border border-slate-200 dark:border-slate-700 text-sm text-right text-slate-900 dark:text-white focus-ring tabular-nums"
                              />
                            )}
                          </td>
                          <td className="px-4 py-3 text-right hidden md:table-cell">
                            <span className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">{formatMoney(receives, item.currency, 0)}</span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <StatusBadge status={item.status} size="sm" />
                          </td>
                          <td className="px-4 py-3">
                            {!processing && item.status !== 'completed' && (
                              <button onClick={() => removeItem(item.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>

            {!processing && (
              <div className="flex flex-col sm:flex-row gap-3">
                <Button variant="outline" onClick={addItem} icon={<Plus className="w-4 h-4" />}>Add row</Button>
                <Button fullWidth size="lg" onClick={processPayroll} disabled={validItems.length === 0} icon={<Zap className="w-4 h-4" fill="white" />}>
                  Process {validItems.length} payment{validItems.length !== 1 ? 's' : ''}
                </Button>
              </div>
            )}
          </>
        )
      )}

      {/* Report screen */}
      {showReport && (
        <div className="animate-fade-in">
          <Card className="p-6 mb-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full bg-success-500 flex items-center justify-center">
                <Check className="w-6 h-6 text-white" strokeWidth={3} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Payroll completed</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">{validItems.length} payments settled on Arc in USDC</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <p className="text-xs text-slate-500 mb-1">Total sent</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">{formatMoney(totalAmount, 'AED', 0)}</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <p className="text-xs text-slate-500 mb-1">Total fees</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">{formatMoney(totalFees, 'AED', 2)}</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <p className="text-xs text-slate-500 mb-1">Settlement</p>
                <p className="text-lg font-bold text-success-600 dark:text-success-400">&lt; 10s each</p>
              </div>
            </div>

            <div className="space-y-2">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <span className="text-lg">{COUNTRY_FLAGS[item.country]}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.country} · {formatMoney(usdcToCurrency(aedToUsdc(item.amountAed), item.currency), item.currency, 0)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">{formatMoney(item.amountAed, 'AED', 0)}</p>
                    <StatusBadge status="completed" size="sm" />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" onClick={downloadReport} icon={<Download className="w-4 h-4" />}>Download CSV</Button>
            <Button onClick={reset} icon={<Plus className="w-4 h-4" />}>New payroll</Button>
          </div>
          <Button fullWidth variant="ghost" onClick={() => navigate('/app')} className="mt-3">
            Back to Dashboard <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
