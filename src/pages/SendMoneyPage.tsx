import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Send, Clock, Zap, Copy, Download, Share2, ExternalLink, ChevronDown, Info, AlertCircle } from 'lucide-react';
import { useApp, type FeeBreakdown } from '@/context/AppContext';
import { CURRENCIES, getCurrency, formatMoney, formatCrypto, shortHash, SETTLEMENT_STEPS, aedToUsdc } from '@/lib/mock';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SuccessCheck, Confetti } from '@/components/ui/SuccessAnimation';
import { BlockExplorerModal } from '@/components/BlockExplorerModal';
import type { Recipient, Transaction } from '@/types';

type Step = 'amount' | 'recipient' | 'review' | 'processing' | 'success';

const COUNTRY_FLAGS: Record<string, string> = {
  Pakistan: '🇵🇰', India: '🇮🇳', Philippines: '🇵🇭', Egypt: '🇪🇬', Nigeria: '🇳🇬', Bangladesh: '🇧🇩',
};

export function SendMoneyPage() {
  const navigate = useNavigate();
  const { computeFeeBreakdown, createTransaction, addTransaction, updateTxStatus, deductBalance, aedBalance } = useApp();
  const [step, setStep] = useState<Step>('amount');
  const [amount, setAmount] = useState('1000');
  const [currency, setCurrency] = useState('PKR');
  const [recipient, setRecipient] = useState<Recipient>({
    name: '',
    country: 'Pakistan',
    method: 'Bank Transfer',
    accountLabel: 'IBAN',
    accountValue: '',
  });
  const [breakdown, setBreakdown] = useState<FeeBreakdown | null>(null);
  const [tx, setTx] = useState<Transaction | null>(null);
  const [processingStep, setProcessingStep] = useState(-1);
  const [showExplorer, setShowExplorer] = useState(false);
  const [copied, setCopied] = useState(false);

  // Recompute breakdown when amount/currency changes
  useEffect(() => {
    const aed = parseFloat(amount) || 0;
    setBreakdown(computeFeeBreakdown(aed, currency));
  }, [amount, currency, computeFeeBreakdown]);

  const numAmount = parseFloat(amount) || 0;
  const insufficient = numAmount > aedBalance;
  const amountError =
    amount === '' || isNaN(numAmount)
      ? 'Enter an amount to send'
      : numAmount < 10
        ? 'Minimum send amount is AED 10'
        : insufficient
          ? 'Insufficient balance — you have ' + formatMoney(aedBalance, 'AED', 0)
          : '';
  const validAmount = !amountError;

  const nameError = recipient.name.trim() ? '' : 'Enter the recipient\'s name';
  const accountError = recipient.accountValue.trim()
    ? recipient.method === 'USDC Wallet' && !recipient.accountValue.startsWith('0x')
      ? 'Wallet address must start with 0x'
      : ''
    : recipient.method === 'USDC Wallet'
      ? 'Enter the recipient\'s wallet address'
      : 'Enter the recipient\'s IBAN or account number';
  const validRecipient = !nameError && !accountError;

  const handleCurrencyChange = (code: string) => {
    const cur = getCurrency(code);
    setCurrency(code);
    setRecipient((r) => ({ ...r, country: cur.country }));
  };

  const handleMethodChange = (method: string) => {
    setRecipient((r) => ({
      ...r,
      method,
      accountLabel: method === 'USDC Wallet' ? 'Wallet Address' : 'IBAN',
      accountValue: '',
    }));
  };

  const startTransfer = () => {
    const newTx = createTransaction({
      amountAed: numAmount,
      currency,
      recipient,
    });
    setTx(newTx);
    addTransaction(newTx);
    deductBalance(numAmount);
    setStep('processing');
  };

  // Processing animation
  useEffect(() => {
    if (step !== 'processing') return;
    setProcessingStep(0);
    let current = 0;
    const timeouts: ReturnType<typeof setTimeout>[] = [];
    SETTLEMENT_STEPS.forEach((s, i) => {
      const t = setTimeout(() => {
        current = i + 1;
        setProcessingStep(current);
      }, s.durationMs);
      timeouts.push(t);
    });
    const finalT = setTimeout(() => {
      if (tx) {
        updateTxStatus(tx.id, 'completed', Date.now());
      }
      setStep('success');
    }, SETTLEMENT_STEPS.reduce((a, s) => a + s.durationMs, 0) + 300);
    timeouts.push(finalT);
    return () => timeouts.forEach(clearTimeout);
  }, [step, tx, updateTxStatus]);

  const copyTxHash = () => {
    if (tx) {
      navigator.clipboard?.writeText(tx.hash);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const shareReceipt = () => {
    if (navigator.share && tx) {
      navigator.share({
        title: 'PayArc Receipt',
        text: `Sent ${formatMoney(tx.amountAed, 'AED')} to ${tx.recipient.name} — settled in USDC on Arc.`,
      }).catch(() => {});
    }
  };

  const reset = () => {
    setStep('amount');
    setAmount('1000');
    setRecipient({ name: '', country: 'Pakistan', method: 'Bank Transfer', accountLabel: 'IBAN', accountValue: '' });
    setTx(null);
    setProcessingStep(-1);
  };

  return (
    <div className="p-5 sm:p-8 max-w-2xl mx-auto">
      {/* Header with step indicator */}
      {step !== 'processing' && step !== 'success' && (
        <>
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => (step === 'amount' ? navigate('/app') : setStep(step === 'review' ? 'recipient' : 'amount'))}
              className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Step {(['amount', 'recipient', 'review'].indexOf(step) + 1)} of 5
              </span>
              <div className="flex items-center gap-1.5">
                {['amount', 'recipient', 'review'].map((s, i) => {
                  const stepIndex = ['amount', 'recipient', 'review'].indexOf(step);
                  return (
                    <div
                      key={s}
                      className={`h-1.5 rounded-full transition-all ${i <= stepIndex ? 'bg-brand-600 w-8' : 'bg-slate-200 dark:bg-slate-800 w-6'}`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
            {step === 'amount' && 'Send money'}
            {step === 'recipient' && 'Recipient details'}
            {step === 'review' && 'Review & confirm'}
          </h1>
        </>
      )}

      {/* STEP 1: Amount */}
      {step === 'amount' && breakdown && (
        <div className="animate-fade-in space-y-5">
          {/* Amount input */}
          <Card className="p-6">
            <label className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2 block">You send</label>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 rounded-xl px-3.5 py-3">
                <span className="text-xl">🇦🇪</span>
                <span className="font-semibold text-slate-900 dark:text-white">AED</span>
              </div>
              <input
                type="number"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="flex-1 h-14 text-3xl font-bold text-slate-900 dark:text-white bg-transparent border-0 focus:outline-none placeholder:text-slate-300 tabular-nums"
              />
            </div>
            <p className="text-xs text-slate-500 mt-2">Available: {formatMoney(aedBalance, 'AED', 0)}</p>
            {amountError && (
              <div className="flex items-center gap-1.5 mt-2 text-xs text-red-500">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                {amountError}
              </div>
            )}
          </Card>

          {/* Currency selector */}
          <Card className="p-6">
            <label className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-3 block">Recipient gets</label>
            <div className="grid grid-cols-3 gap-2">
              {CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  onClick={() => handleCurrencyChange(c.code)}
                  className={`flex flex-col items-center gap-1 py-3 rounded-xl border transition-all ${
                    currency === c.code
                      ? 'border-brand-600 bg-brand-50 dark:bg-brand-500/10 dark:border-brand-500'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <span className="text-2xl">{c.flag}</span>
                  <span className={`text-sm font-semibold ${currency === c.code ? 'text-brand-700 dark:text-brand-300' : 'text-slate-700 dark:text-slate-300'}`}>{c.code}</span>
                </button>
              ))}
            </div>

            {/* Live-ish rate */}
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">Exchange rate</span>
              <span className="font-medium text-slate-900 dark:text-white font-mono">{breakdown.rate}</span>
            </div>
          </Card>

          {/* Fee breakdown */}
          <Card className="p-6">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Cost breakdown</h3>
            <div className="space-y-3">
              <BreakdownRow label="Amount sent" value={formatMoney(breakdown.amountAed, 'AED')} />
              <BreakdownRow label="AED → USDC conversion" value={formatCrypto(breakdown.amountUsdc)} sub="1 AED = 0.2723 USDC" />
              <BreakdownRow label="Circle network fee" value={formatMoney(breakdown.circleFeeAed, 'AED', 2)} valueSub={`~${formatMoney(breakdown.circleFeeUsd, 'USD', 2)}`} sub="Flat, transparent" tooltip="A flat fee charged by Circle for minting and transferring USDC across their network." />
              <BreakdownRow label="CCTP cross-chain fee" value={formatMoney(breakdown.cctpFeeAed, 'AED', 2)} valueSub={`~${formatMoney(breakdown.cctpFeeUsd, 'USD', 2)}`} sub="Arc → destination" tooltip="Circle's Cross-Chain Transfer Protocol fee for moving USDC between blockchains without wrapped assets." />
              <div className="h-px bg-slate-100 dark:bg-slate-800" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Recipient receives</p>
                  <p className="text-xs text-slate-500">{formatCrypto(breakdown.receiveUsdc)} after fees</p>
                </div>
                <p className="text-xl font-bold text-success-600 dark:text-success-400 tabular-nums">
                  {formatMoney(breakdown.amountReceived, breakdown.currency, 0)}
                </p>
              </div>
            </div>

            {/* Settlement time highlight */}
            <div className="mt-4 flex items-center gap-3 bg-success-50 dark:bg-success-500/10 rounded-xl p-3.5">
              <div className="w-9 h-9 rounded-lg bg-success-500 flex items-center justify-center flex-shrink-0">
                <Zap className="w-4 h-4 text-white" fill="white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-success-800 dark:text-success-300">Settles in under 10 seconds</p>
                <p className="text-xs text-success-700 dark:text-success-400">vs 3-5 days with traditional banks</p>
              </div>
            </div>
          </Card>

          <Button fullWidth size="lg" disabled={!validAmount} onClick={() => setStep('recipient')}>
            Continue
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* STEP 2: Recipient */}
      {step === 'recipient' && (
        <div className="animate-fade-in space-y-5">
          <Card className="p-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Recipient name</label>
              <input
                type="text"
                value={recipient.name}
                onChange={(e) => setRecipient({ ...recipient, name: e.target.value })}
                placeholder="Imran Khan"
                className={`w-full h-12 px-4 rounded-xl bg-white dark:bg-slate-900 border text-slate-900 dark:text-white placeholder:text-slate-400 focus-ring ${nameError ? 'border-red-400 dark:border-red-500/50' : 'border-slate-300 dark:border-slate-700'}`}
              />
              {nameError && (
                <div className="flex items-center gap-1.5 mt-1.5 text-xs text-red-500">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  {nameError}
                </div>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Destination country</label>
              <div className="relative">
                <select
                  value={recipient.country}
                  onChange={(e) => {
                    const country = e.target.value;
                    const cur = CURRENCIES.find((c) => c.country === country);
                    setRecipient({ ...recipient, country });
                    if (cur) handleCurrencyChange(cur.code);
                  }}
                  className="w-full h-12 pl-4 pr-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus-ring appearance-none"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.country}>{c.flag} {c.country} ({c.code})</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Delivery method</label>
              <div className="grid grid-cols-2 gap-2">
                {['Bank Transfer', 'USDC Wallet'].map((m) => (
                  <button
                    key={m}
                    onClick={() => handleMethodChange(m)}
                    className={`py-3 rounded-xl border text-sm font-medium transition-all ${
                      recipient.method === m
                        ? 'border-brand-600 bg-brand-50 dark:bg-brand-500/10 dark:border-brand-500 text-brand-700 dark:text-brand-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">{recipient.accountLabel}</label>
              <input
                type="text"
                value={recipient.accountValue}
                onChange={(e) => setRecipient({ ...recipient, accountValue: e.target.value })}
                placeholder={recipient.method === 'USDC Wallet' ? '0x...' : 'PK36SCBL0000001123456702'}
                className={`w-full h-12 px-4 rounded-xl bg-white dark:bg-slate-900 border text-slate-900 dark:text-white placeholder:text-slate-400 focus-ring ${recipient.method === 'USDC Wallet' ? 'font-mono' : ''} ${accountError ? 'border-red-400 dark:border-red-500/50' : 'border-slate-300 dark:border-slate-700'}`}
              />
              {accountError && (
                <div className="flex items-center gap-1.5 mt-1.5 text-xs text-red-500">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  {accountError}
                </div>
              )}
            </div>
          </Card>

          <Button fullWidth size="lg" disabled={!validRecipient} onClick={() => setStep('review')}>
            Review transfer
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* STEP 3: Review */}
      {step === 'review' && breakdown && (
        <div className="animate-fade-in space-y-5">
          <Card className="p-6">
            {/* Amount summary */}
            <div className="text-center mb-6">
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">You're sending</p>
              <p className="text-4xl font-bold text-slate-900 dark:text-white tabular-nums">{formatMoney(breakdown.amountAed, 'AED', 0)}</p>
              <div className="mt-2 inline-flex items-center gap-1.5 text-sm text-slate-500">
                <ArrowRight className="w-3.5 h-3.5" />
                <span className="font-semibold text-success-600 dark:text-success-400">{formatMoney(breakdown.amountReceived, breakdown.currency, 0)} {breakdown.currency}</span>
                <span className="text-slate-400">to {COUNTRY_FLAGS[recipient.country]}</span>
              </div>
            </div>

            <div className="h-px bg-slate-100 dark:bg-slate-800 mb-4" />

            {/* Recipient */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-lg font-bold">
                {recipient.name.charAt(0) || '?'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-900 dark:text-white">{recipient.name}</p>
                <p className="text-xs text-slate-500">{recipient.country} · {recipient.method}</p>
              </div>
            </div>

            <div className="h-px bg-slate-100 dark:bg-slate-800 mb-4" />

            {/* Breakdown */}
            <div className="space-y-2.5">
              <BreakdownRow label="Amount sent" value={formatMoney(breakdown.amountAed, 'AED')} />
              <BreakdownRow label="Converted to USDC" value={formatCrypto(breakdown.amountUsdc)} />
              <BreakdownRow label="Circle network fee" value={formatMoney(breakdown.circleFeeAed, 'AED', 2)} valueSub={`~${formatMoney(breakdown.circleFeeUsd, 'USD', 2)}`} />
              <BreakdownRow label="CCTP cross-chain fee" value={formatMoney(breakdown.cctpFeeAed, 'AED', 2)} valueSub={`~${formatMoney(breakdown.cctpFeeUsd, 'USD', 2)}`} />
              <div className="h-px bg-slate-100 dark:bg-slate-800" />
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900 dark:text-white">Recipient receives</span>
                <span className="font-bold text-success-600 dark:text-success-400 text-lg tabular-nums">{formatMoney(breakdown.amountReceived, breakdown.currency, 0)}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-3">
                <Clock className="w-3.5 h-3.5" />
                <span>Estimated settlement: <span className="font-semibold text-success-600 dark:text-success-400">under 10 seconds</span></span>
              </div>
            </div>
          </Card>

          <Button fullWidth size="lg" onClick={startTransfer} icon={<Send className="w-4 h-4" />}>
            Confirm & Send {formatMoney(breakdown.amountAed, 'AED', 0)}
          </Button>
          <p className="text-center text-xs text-slate-400">By confirming, you authorize PayArc to convert AED to USDC and settle via Arc blockchain.</p>
        </div>
      )}

      {/* STEP 4: Processing */}
      {step === 'processing' && tx && (
        <div className="animate-fade-in flex flex-col items-center justify-center min-h-[60vh]">
          <div className="relative mb-8">
            <span className="absolute inset-0 rounded-full bg-brand-500/20 animate-pulse-ring" />
            <span className="absolute inset-0 rounded-full bg-brand-500/15 animate-pulse-ring" style={{ animationDelay: '0.5s' }} />
            <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center shadow-lg shadow-brand-600/30">
              <Zap className="w-12 h-12 text-white animate-pulse" fill="white" />
            </div>
          </div>

          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">Settling your transfer</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">Converting and delivering on-chain…</p>

          <div className="w-full max-w-md space-y-3">
            {SETTLEMENT_STEPS.map((s, i) => {
              const done = processingStep > i;
              const current = processingStep === i;
              const pending = processingStep < i;
              return (
                <div
                  key={i}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all duration-300 ${
                    done
                      ? 'border-success-200 bg-success-50 dark:border-success-500/20 dark:bg-success-500/10'
                      : current
                      ? 'border-brand-200 bg-brand-50 dark:border-brand-500/20 dark:bg-brand-500/10'
                      : 'border-slate-200 dark:border-slate-800 opacity-50'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                    done ? 'bg-success-500' : current ? 'bg-brand-500' : 'bg-slate-200 dark:bg-slate-800'
                  }`}>
                    {done ? (
                      <Check className="w-4 h-4 text-white" strokeWidth={3} />
                    ) : current ? (
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-slate-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${done ? 'text-success-800 dark:text-success-300' : current ? 'text-brand-800 dark:text-brand-300' : 'text-slate-500'}`}>
                      {s.label}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{s.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 5: Success */}
      {step === 'success' && tx && breakdown && (
        <div className="animate-fade-in">
          <Confetti />
          <div className="flex flex-col items-center text-center mb-6">
            <SuccessCheck size={80} />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-4 mb-1">Transfer complete!</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {formatMoney(tx.amountAed, 'AED', 0)} sent to {tx.recipient.name}
            </p>
            <p className="text-lg font-bold text-success-600 dark:text-success-400 mt-1">
              {formatMoney(tx.amountReceived, tx.currency, 0)} {tx.currency} delivered
            </p>
          </div>

          {/* Receipt card */}
          <Card className="p-5 mb-4">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Transaction Receipt</span>
              <span className="text-xs text-slate-400">{new Date(tx.createdAt).toLocaleString()}</span>
            </div>

            <div className="space-y-2.5 text-sm">
              <BreakdownRow label="Amount sent" value={formatMoney(tx.amountAed, 'AED')} />
              <BreakdownRow label="USDC converted" value={formatCrypto(tx.amountUsdc)} />
              <BreakdownRow label="Network fee" value={formatMoney(tx.feeAed, 'AED', 2)} valueSub={`~${formatMoney(breakdown.totalFeeUsd, 'USD', 2)}`} />
              <BreakdownRow label="Recipient" value={tx.recipient.name} />
              <BreakdownRow label="Destination" value={`${tx.recipient.country} · ${tx.currency}`} />
              <div className="h-px bg-slate-100 dark:bg-slate-800" />
              <BreakdownRow label="Received" value={`${formatMoney(tx.amountReceived, tx.currency, 0)} ${tx.currency}`} highlight />
            </div>

            {/* Tx hash */}
            <button
              onClick={() => setShowExplorer(true)}
              className="mt-4 w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <div className="text-left min-w-0">
                <p className="text-xs text-slate-500 mb-0.5">Transaction hash</p>
                <p className="text-xs font-mono text-slate-900 dark:text-white truncate">{shortHash(tx.hash, 14, 10)}</p>
              </div>
              <ExternalLink className="w-4 h-4 text-brand-600 dark:text-brand-400 flex-shrink-0 ml-2" />
            </button>
          </Card>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            <Button variant="outline" onClick={copyTxHash} icon={copied ? <Check className="w-4 h-4 text-success-500" /> : <Copy className="w-4 h-4" />}>
              {copied ? 'Copied!' : 'Copy hash'}
            </Button>
            <Button variant="outline" onClick={shareReceipt} icon={<Share2 className="w-4 h-4" />}>
              Share
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={reset} icon={<Send className="w-4 h-4" />}>
              Send another
            </Button>
            <Button onClick={() => navigate('/app')}>
              Back to Dashboard
            </Button>
          </div>
        </div>
      )}

      <BlockExplorerModal tx={tx} open={showExplorer} onClose={() => setShowExplorer(false)} />
    </div>
  );
}

function BreakdownRow({ label, value, valueSub, sub, highlight, tooltip }: { label: string; value: string; valueSub?: string; sub?: string; highlight?: boolean; tooltip?: string }) {
  const [showTip, setShowTip] = useState(false);
  return (
    <div className="flex items-center justify-between">
      <div>
        <div className="flex items-center gap-1">
          <p className={`text-sm ${highlight ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>{label}</p>
          {tooltip && (
            <div className="relative">
              <Info
                className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-help transition-colors"
                onMouseEnter={() => setShowTip(true)}
                onMouseLeave={() => setShowTip(false)}
                onClick={() => setShowTip((v) => !v)}
              />
              {showTip && (
                <div className="absolute left-0 top-6 z-10 w-56 p-3 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs leading-relaxed shadow-lg">
                  {tooltip}
                </div>
              )}
            </div>
          )}
        </div>
        {sub && <p className="text-xs text-slate-400">{sub}</p>}
      </div>
      <div className="text-right">
        <p className={`text-sm font-medium tabular-nums ${highlight ? 'font-bold text-success-600 dark:text-success-400 text-base' : 'text-slate-900 dark:text-white'}`}>
          {value}
        </p>
        {valueSub && <p className="text-xs text-slate-400">{valueSub}</p>}
      </div>
    </div>
  );
}
