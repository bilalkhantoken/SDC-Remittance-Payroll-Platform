import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, ArrowRight, Shield, Zap as Bolt, Globe, Clock, TrendingUp, Check, ChevronRight } from 'lucide-react';
import { CURRENCIES, AED_TO_USD, formatPlain, TOTAL_FEE_AED } from '@/lib/mock';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { useApp } from '@/context/AppContext';

function useLiveRates() {
  const [rates, setRates] = useState(() =>
    CURRENCIES.map((c) => ({ ...c, rate: AED_TO_USD * c.rateFromUsd, change: 0 })),
  );
  useEffect(() => {
    const id = setInterval(() => {
      setRates((prev) =>
        prev.map((r) => {
          const drift = (Math.random() - 0.5) * 0.004;
          const newRate = r.rate * (1 + drift);
          return { ...r, rate: newRate, change: ((newRate - r.rate) / r.rate) * 100 };
        }),
      );
    }, 2500);
    return () => clearInterval(id);
  }, []);
  return rates;
}

export function LandingPage() {
  const navigate = useNavigate();
  const { user, isOnboarded } = useApp();
  const rates = useLiveRates();

  const handleCta = (path: string) => {
    if (isOnboarded && user) navigate('/app');
    else navigate('/onboarding');
    if (isOnboarded && path === '/app/send') navigate('/app/send');
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 overflow-x-hidden">
      {/* Nav */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-lg border-b border-slate-200/60 dark:border-slate-800/60">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center shadow-lg shadow-brand-600/30">
              <Zap className="w-5 h-5 text-white" fill="white" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">PayArc</span>
              <span className="hidden sm:block text-[10px] font-semibold text-brand-600 dark:text-brand-400 -mt-1">STABLECOIN COMMERCE</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/app/how-it-works')} className="hidden sm:inline-flex items-center text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white px-3 py-2 rounded-lg transition-colors">
              How It Works
            </button>
            <button onClick={() => handleCta('/app')} className="inline-flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm shadow-brand-600/20">
              {isOnboarded ? 'Open App' : 'Get Started'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        {/* Background gradient */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-brand-500/10 blur-3xl" />
          <div className="absolute top-20 -left-40 w-[500px] h-[500px] rounded-full bg-success-500/10 blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-12">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-500/20 mb-6 animate-fade-in">
              <span className="w-1.5 h-1.5 rounded-full bg-success-500 animate-pulse" />
              <span className="text-xs font-semibold text-brand-700 dark:text-brand-300">The Stablecoin Commerce Stack Challenge</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.05] animate-slide-up">
              Pay in AED.
              <br />
              <span className="bg-gradient-to-r from-brand-600 to-success-500 bg-clip-text text-transparent">Settle in USDC.</span>
              <br />
              Arrive in local currency.
            </h1>

            <p className="mt-6 text-lg text-slate-600 dark:text-slate-400 max-w-2xl animate-slide-up" style={{ animationDelay: '0.1s' }}>
              Cross-border remittance and payroll for UAE-based senders. Transparent fees, real-time confirmation, settlement in under 10 seconds — powered by Circle USDC and Arc blockchain.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <button onClick={() => handleCta('/app/send')} className="inline-flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3.5 rounded-xl text-base transition-all shadow-lg shadow-brand-600/25 hover:shadow-brand-600/40 hover:-translate-y-0.5">
                <Zap className="w-5 h-5" fill="white" />
                Send Money Now
              </button>
              <button onClick={() => handleCta('/app/payroll')} className="inline-flex items-center justify-center gap-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-semibold px-6 py-3.5 rounded-xl text-base transition-all hover:bg-slate-50 dark:hover:bg-slate-800 hover:-translate-y-0.5">
                Try Payroll Demo
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Trust badges */}
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 animate-fade-in" style={{ animationDelay: '0.3s' }}>
              {[
                { icon: Shield, label: 'Powered by Circle USDC' },
                { icon: Bolt, label: 'Settled on Arc' },
                { icon: Clock, label: 'Real-time settlement' },
              ].map((b) => {
                const Icon = b.icon;
                return (
                  <div key={b.label} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <Icon className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                    <span className="font-medium">{b.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Rate ticker */}
          <div className="mt-14 animate-slide-up" style={{ animationDelay: '0.35s' }}>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Live Rates · AED → Local</span>
              <span className="w-1.5 h-1.5 rounded-full bg-success-500 animate-pulse" />
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
              {rates.map((r) => {
                const up = r.change >= 0;
                return (
                  <div key={r.code} className="flex-shrink-0 w-52 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-card p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{r.flag}</span>
                        <span className="font-semibold text-slate-900 dark:text-white text-sm">{r.code}</span>
                      </div>
                      <span className={`text-xs font-semibold ${up ? 'text-success-600' : 'text-red-500'}`}>
                        {up ? '▲' : '▼'} {Math.abs(r.change).toFixed(2)}%
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                      {formatPlain(r.rate, 2)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">1 AED = {r.rate.toFixed(2)} {r.code}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 border-t border-slate-100 dark:border-slate-900">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Bolt,
              title: 'Instant settlement',
              desc: 'USDC settles on Arc in seconds — not the 3-5 days banks take. Recipients see funds arrive in real time.',
              stat: '< 10s',
              statLabel: 'settlement',
            },
            {
              icon: Shield,
              title: 'Transparent fees',
              desc: 'A flat network fee with no hidden spreads. See exactly what you pay and what arrives — before you send.',
              stat: `AED ${TOTAL_FEE_AED.toFixed(2)}`,
              statLabel: 'flat fee',
            },
            {
              icon: Globe,
              title: 'Global reach',
              desc: 'Send to Pakistan, India, Philippines, Egypt, Nigeria and more — paid out in local currency via Circle Gateway.',
              stat: '6+',
              statLabel: 'corridors',
            },
          ].map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 hover:shadow-card-lg transition-all duration-200">
                <div className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{f.desc}</p>
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-brand-600 dark:text-brand-400">{f.stat}</span>
                  <span className="text-xs text-slate-500">{f.statLabel}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Comparison */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 border-t border-slate-100 dark:border-slate-900">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">Why PayArc beats traditional banks</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">Same transfer. Radically different experience.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* Bank */}
          <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Traditional Bank</span>
            </div>
            <ul className="space-y-3">
              {[
                { label: 'Settlement time', value: '3-5 business days', bad: true },
                { label: 'Transfer fee', value: 'AED 35 + 2.5% spread', bad: true },
                { label: 'Exchange rate', value: 'Hidden markup', bad: true },
                { label: 'Tracking', value: 'Opaque / manual', bad: true },
              ].map((r) => (
                <li key={r.label} className="flex items-center justify-between">
                  <span className="text-sm text-slate-600 dark:text-slate-400">{r.label}</span>
                  <span className="text-sm font-semibold text-slate-500 dark:text-slate-500 line-through">{r.value}</span>
                </li>
              ))}
            </ul>
          </div>
          {/* PayArc */}
          <div className="bg-gradient-to-br from-brand-600 to-brand-800 rounded-2xl p-6 text-white shadow-card-lg shadow-brand-600/20 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
            <div className="flex items-center gap-2 mb-4 relative">
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-200">PayArc</span>
            </div>
            <ul className="space-y-3 relative">
              {[
                { label: 'Settlement time', value: '< 10 seconds' },
                { label: 'Transfer fee', value: `AED ${TOTAL_FEE_AED.toFixed(2)} flat` },
                { label: 'Exchange rate', value: 'Real, transparent' },
                { label: 'Tracking', value: 'On-chain, real-time' },
              ].map((r) => (
                <li key={r.label} className="flex items-center justify-between">
                  <span className="text-sm text-brand-100">{r.label}</span>
                  <span className="text-sm font-semibold flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-success-300" />
                    {r.value}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Stats band */}
      <section className="bg-slate-900 dark:bg-slate-900 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: 8.2, suffix: 's', label: 'Avg settlement time', decimals: 1 },
              { value: 94, suffix: '%', label: 'Cheaper than banks', decimals: 0 },
              { value: 6, suffix: '+', label: 'Destination corridors', decimals: 0 },
              { value: TOTAL_FEE_AED, prefix: 'AED ', suffix: '', label: 'Flat network fee', decimals: 2 },
            ].map((s, i) => (
              <div key={i}>
                <p className="text-3xl sm:text-4xl font-bold text-white tabular-nums">
                  <AnimatedNumber value={s.value} prefix={s.prefix} suffix={s.suffix} decimals={s.decimals} />
                </p>
                <p className="text-sm text-slate-400 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">Send your first transfer in under a minute</h2>
        <p className="mt-3 text-slate-600 dark:text-slate-400 max-w-xl mx-auto">No account needed for the demo. Click through the full flow and see how stablecoin commerce works.</p>
        <button onClick={() => handleCta('/app')} className="mt-8 inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold px-7 py-4 rounded-xl text-base transition-all shadow-lg shadow-brand-600/25 hover:-translate-y-0.5">
          <Zap className="w-5 h-5" fill="white" />
          {isOnboarded ? 'Open Dashboard' : 'Start Free Demo'}
        </button>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" fill="white" />
            </div>
            <span className="font-semibold text-slate-900 dark:text-white text-sm">PayArc</span>
            <span className="text-xs text-slate-400">· Hackathon concept demo</span>
          </div>
          <p className="text-xs text-slate-400">Powered by Circle USDC · Settled on Arc · Not a real financial product</p>
        </div>
      </footer>
    </div>
  );
}
