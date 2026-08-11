import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, ArrowLeft, ArrowRight, Check, ShieldCheck, Loader2, Wallet, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { randomWalletAddress, shortHash } from '@/lib/mock';
import { Button } from '@/components/ui/Button';
import type { User } from '@/types';

type Step = 'form' | 'kyc' | 'wallet' | 'done';

export function OnboardingPage() {
  const navigate = useNavigate();
  const { onboard, isOnboarded } = useApp();
  const [step, setStep] = useState<Step>('form');
  const [form, setForm] = useState({ name: '', email: '', country: 'United Arab Emirates', phone: '' });
  const [kycProgress, setKycProgress] = useState(0);
  const [walletAddress] = useState(() => randomWalletAddress());
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOnboarded) navigate('/app');
  }, [isOnboarded, navigate]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Please enter your name';
    if (!form.email.trim()) e.email = 'Please enter your email';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.phone.trim()) e.phone = 'Please enter your phone number';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submitForm = () => {
    if (!validate()) return;
    setStep('kyc');
  };

  // KYC progress animation
  useEffect(() => {
    if (step !== 'kyc') return;
    setKycProgress(0);
    const stages = [15, 35, 55, 75, 90, 100];
    let i = 0;
    const id = setInterval(() => {
      if (i < stages.length) {
        setKycProgress(stages[i]);
        i++;
      } else {
        clearInterval(id);
        setTimeout(() => setStep('wallet'), 600);
      }
    }, 450);
    return () => clearInterval(id);
  }, [step]);

  // Auto-advance from wallet to done
  useEffect(() => {
    if (step !== 'wallet') return;
    const t = setTimeout(() => {
      const user: User = {
        ...form,
        walletAddress,
        kycStatus: 'verified',
        createdAt: Date.now(),
      };
      onboard(user);
      setStep('done');
    }, 2000);
    return () => clearTimeout(t);
  }, [step, form, walletAddress, onboard]);

  const kycStages = [
    { pct: 25, label: 'Verifying identity document…' },
    { pct: 50, label: 'Running AML / sanctions check…' },
    { pct: 75, label: 'Matching biometric data…' },
    { pct: 100, label: 'Verification complete' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-2xl mx-auto px-5 h-16 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" fill="white" />
            </div>
            <span className="font-semibold text-slate-900 dark:text-white text-sm">PayArc</span>
          </div>
        </div>
      </header>

      {/* Progress indicator */}
      <div className="max-w-2xl w-full mx-auto px-5 pt-8">
        <div className="flex items-center justify-between mb-2">
          {['Your details', 'Verify identity', 'Create wallet'].map((label, i) => {
            const stepIndex = ['form', 'kyc', 'wallet', 'done'].indexOf(step);
            const active = i <= stepIndex;
            return (
              <div key={label} className="flex items-center gap-2 flex-1">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${active ? 'bg-brand-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
                  {active && i < stepIndex ? <Check className="w-3.5 h-3.5" /> : i + 1}
                </div>
                {i < 2 && <div className={`flex-1 h-0.5 rounded-full transition-all ${i < stepIndex ? 'bg-brand-600' : 'bg-slate-200 dark:bg-slate-800'}`} />}
              </div>
            );
          })}
        </div>
        <div className="flex justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400 px-0">
          <span>Details</span>
          <span>Verify</span>
          <span>Wallet</span>
        </div>
      </div>

      <div className="flex-1 flex items-start justify-center px-5 py-10">
        <div className="w-full max-w-md">
          {/* Step: Form */}
          {step === 'form' && (
            <div className="animate-scale-in">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Create your account</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Fill in your details to get started. This is a demo — no real data is collected.</p>
              <div className="space-y-4">
                <Field label="Full name" error={errors.name}>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Khalid Al Mansoori"
                    className="w-full h-12 px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus-ring"
                  />
                </Field>
                <Field label="Email" error={errors.email}>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="khalid@example.com"
                    className="w-full h-12 px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus-ring"
                  />
                </Field>
                <Field label="Country" >
                  <select
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    className="w-full h-12 px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus-ring"
                  >
                    <option>United Arab Emirates</option>
                    <option>Saudi Arabia</option>
                    <option>Qatar</option>
                    <option>Kuwait</option>
                    <option>Bahrain</option>
                    <option>Oman</option>
                  </select>
                </Field>
                <Field label="Phone number" error={errors.phone}>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+971 50 123 4567"
                    className="w-full h-12 px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus-ring"
                  />
                </Field>
                <Button fullWidth size="lg" onClick={submitForm} className="mt-2">
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Step: KYC */}
          {step === 'kyc' && (
            <div className="animate-scale-in text-center">
              <div className="relative inline-flex items-center justify-center mb-6">
                <span className="absolute inset-0 rounded-full bg-brand-500/20 animate-pulse-ring" />
                <span className="absolute inset-0 rounded-full bg-brand-500/15 animate-pulse-ring" style={{ animationDelay: '0.5s' }} />
                <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center shadow-lg shadow-brand-600/30">
                  <ShieldCheck className="w-10 h-10 text-white" />
                </div>
              </div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Verifying your identity</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">Running automated KYC & AML checks. This usually takes a few seconds.</p>

              {/* Progress bar */}
              <div className="bg-slate-200 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden mb-3">
                <div
                  className="h-full bg-gradient-to-r from-brand-500 to-brand-700 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${kycProgress}%` }}
                />
              </div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300 tabular-nums">{kycProgress}%</p>

              {/* Stages */}
              <div className="mt-8 space-y-3 text-left">
                {kycStages.map((s, i) => {
                  const done = kycProgress >= s.pct;
                  const current = kycProgress >= (i === 0 ? 0 : kycStages[i - 1].pct) && kycProgress < s.pct;
                  return (
                    <div key={i} className={`flex items-center gap-3 transition-all ${done ? 'opacity-100' : current ? 'opacity-100' : 'opacity-40'}`}>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${done ? 'bg-success-500' : current ? 'bg-brand-500' : 'bg-slate-200 dark:bg-slate-800'}`}>
                        {done ? <Check className="w-3.5 h-3.5 text-white" /> : current ? <Loader2 className="w-3.5 h-3.5 text-white animate-spin" /> : <span className="w-2 h-2 rounded-full bg-slate-400" />}
                      </div>
                      <span className={`text-sm ${done ? 'text-slate-900 dark:text-white font-medium' : 'text-slate-500'}`}>{s.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step: Wallet */}
          {step === 'wallet' && (
            <div className="animate-scale-in text-center">
              <div className="relative inline-flex items-center justify-center mb-6">
                <span className="absolute inset-0 rounded-full bg-success-500/20 animate-pulse-ring" />
                <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-success-500 to-success-700 flex items-center justify-center shadow-lg shadow-success-500/30">
                  <Wallet className="w-10 h-10 text-white" />
                </div>
              </div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Creating your Circle Wallet</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">Generating your USDC wallet on Arc blockchain…</p>

              <div className="bg-slate-900 dark:bg-slate-800/50 rounded-2xl p-5 text-left">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-brand-400" />
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Wallet Address</span>
                </div>
                <p className="text-sm font-mono text-white break-all">{walletAddress}</p>
                <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-slate-500">Network</span>
                  <span className="text-xs font-semibold text-brand-400">Arc Blockchain</span>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-brand-500" />
                Initializing wallet…
              </div>
            </div>
          )}

          {/* Step: Done */}
          {step === 'done' && (
            <div className="animate-scale-in text-center">
              <div className="relative inline-flex items-center justify-center mb-6">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-success-500 to-success-700 flex items-center justify-center shadow-lg shadow-success-500/30">
                  <Check className="w-10 h-10 text-white" strokeWidth={3} />
                </div>
              </div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">You're all set!</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Your account is verified and your wallet is ready.</p>

              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 text-left mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-lg font-bold">
                    {form.name.charAt(0) || 'U'}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{form.name || 'User'}</p>
                    <p className="text-xs text-slate-500">{form.email}</p>
                  </div>
                  <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-success-600 bg-success-50 dark:bg-success-500/10 px-2 py-1 rounded-full">
                    <ShieldCheck className="w-3 h-3" /> Verified
                  </span>
                </div>
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs text-slate-500 mb-1">Wallet Address</p>
                  <p className="text-xs font-mono text-slate-700 dark:text-slate-300 break-all">{shortHash(walletAddress, 12, 8)}</p>
                </div>
              </div>

              <Button fullWidth size="lg" onClick={() => navigate('/app')}>
                Enter Dashboard
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
