import { useNavigate } from 'react-router-dom';
import { Wallet, ArrowRight, ArrowDown, Network, GitBranch, Building2, Check, Zap, Shield, Layers, Coins, Globe } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const STEPS = [
  {
    icon: Wallet,
    title: 'User deposits AED',
    product: 'Circle Wallets',
    desc: 'Sender funds their Circle Wallet in AED. Circle custodies the deposit and mints an equivalent amount of USDC.',
    color: 'brand',
  },
  {
    icon: Coins,
    title: 'AED → USDC conversion',
    product: 'USDC',
    desc: 'Circle minting converts the AED deposit 1:1 into USDC, the regulated dollar-backed stablecoin.',
    color: 'brand',
  },
  {
    icon: Network,
    title: 'Settle on Arc blockchain',
    product: 'Arc',
    desc: 'USDC is transferred on-chain on Arc — a fast, low-cost L1. Settlement confirms in seconds.',
    color: 'success',
  },
  {
    icon: GitBranch,
    title: 'CCTP cross-chain bridge',
    product: 'CCTP with Bridge Kit',
    desc: 'If the destination is on another chain, Circle\'s Cross-Chain Transfer Protocol burns USDC on Arc and mints it on the destination chain — no wrapped assets, no liquidity fragmentation.',
    color: 'brand',
  },
  {
    icon: Building2,
    title: 'Circle Gateway payout',
    product: 'Circle Gateway',
    desc: 'The Circle Gateway converts USDC to local fiat and routes it to the recipient\'s bank or wallet in their local currency.',
    color: 'success',
  },
  {
    icon: Check,
    title: 'Recipient receives local currency',
    product: 'Local Currency',
    desc: 'Funds arrive in the recipient\'s local currency — within seconds, with transparent fees and real-time tracking.',
    color: 'success',
  },
];

const colorMap: Record<string, { bg: string; text: string; border: string }> = {
  brand: { bg: 'bg-brand-50 dark:bg-brand-500/10', text: 'text-brand-600 dark:text-brand-400', border: 'border-brand-200 dark:border-brand-500/20' },
  success: { bg: 'bg-success-50 dark:bg-success-500/10', text: 'text-success-600 dark:text-success-400', border: 'border-success-200 dark:border-success-500/20' },
};

export function HowItWorksPage() {
  const navigate = useNavigate();

  return (
    <div className="p-5 sm:p-8 max-w-5xl mx-auto">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-500/20 mb-4">
          <Layers className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
          <span className="text-xs font-semibold text-brand-700 dark:text-brand-300">The Stablecoin Commerce Stack</span>
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">How PayArc works</h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          PayArc combines Circle's stablecoin infrastructure with Arc blockchain to move money across borders in seconds. Here's the architecture behind every transfer.
        </p>
      </div>

      {/* Architecture diagram */}
      <div className="relative mb-12">
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-4 lg:gap-0 relative items-stretch">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            const c = colorMap[step.color];
            return (
              <div key={i} className="relative flex lg:contents">
                <Card className="p-4 h-full flex-1">
                  <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center mb-3`}>
                    <Icon className={`w-5 h-5 ${c.text}`} />
                  </div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[10px] font-bold text-slate-400">STEP {i + 1}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1.5 leading-tight">{step.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-2">{step.desc}</p>
                  <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-md ${c.bg} ${c.text} text-[10px] font-semibold`}>
                    {step.product}
                  </div>
                </Card>
                {/* Arrow between steps */}
                {i < STEPS.length - 1 && (
                  <>
                    <div className="lg:hidden flex justify-center py-1 w-full">
                      <ArrowDown className="w-4 h-4 text-slate-300" />
                    </div>
                    <div className="hidden lg:flex items-center justify-center px-1 flex-shrink-0">
                      <ArrowRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Circle products used */}
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Circle products powering PayArc</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
        {[
          { icon: Coins, name: 'USDC', desc: 'The regulated, dollar-backed stablecoin that moves value across borders instantly. 1 USDC = 1 USD.', tag: 'Stablecoin' },
          { icon: Wallet, name: 'Circle Wallets', desc: 'Custodial wallets that hold user balances and manage AED deposits and USDC minting.', tag: 'Wallet Infrastructure' },
          { icon: GitBranch, name: 'CCTP with Bridge Kit', desc: 'Cross-Chain Transfer Protocol for native USDC bridging between chains — no wrapped assets, no liquidity fragmentation.', tag: 'Interoperability' },
          { icon: Building2, name: 'Circle Gateway', desc: 'Off-ramp infrastructure that converts USDC to local fiat and routes payouts to banks and wallets globally.', tag: 'Payouts' },
        ].map((p, i) => {
          const Icon = p.icon;
          return (
            <Card key={i} className="p-5 flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center flex-shrink-0">
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">{p.name}</h3>
                  <span className="text-[10px] font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded">{p.tag}</span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{p.desc}</p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Why it matters */}
      <Card className="p-6 mb-8 bg-gradient-to-br from-slate-900 to-brand-900 border-0 text-white">
        <h2 className="text-xl font-bold mb-4">Why this stack matters</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: Zap, title: 'Speed', desc: 'On-chain settlement in seconds, not days. No correspondent banking delays.' },
            { icon: Shield, title: 'Transparency', desc: 'Every step is verifiable on-chain. Real fees, real rates, real tracking.' },
            { icon: Globe, title: 'Reach', desc: 'USDC + CCTP + Gateway = global payouts in local currency, anywhere.' },
          ].map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i}>
                <Icon className="w-6 h-6 text-brand-300 mb-2" />
                <h3 className="font-semibold mb-1">{f.title}</h3>
                <p className="text-sm text-slate-300">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="text-center">
        <Button size="lg" onClick={() => navigate('/app/send')} icon={<Zap className="w-4 h-4" fill="white" />}>
          Try a live transfer
        </Button>
      </div>
    </div>
  );
}
