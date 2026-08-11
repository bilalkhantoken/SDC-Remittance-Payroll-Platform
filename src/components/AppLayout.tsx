import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Send, Users, History, Network, LogOut, Zap } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { shortHash } from '@/lib/mock';

const navItems = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/send', label: 'Send Money', icon: Send, end: false },
  { to: '/app/payroll', label: 'Payroll', icon: Users, end: false },
  { to: '/app/history', label: 'History', icon: History, end: false },
  { to: '/app/how-it-works', label: 'How It Works', icon: Network, end: false },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, reset } = useApp();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 flex-col fixed inset-y-0 left-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-30">
        <div className="px-6 py-6">
          <NavLink to="/app" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center shadow-lg shadow-brand-600/30">
              <Zap className="w-5 h-5 text-white" fill="white" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">PayArc</span>
              <span className="block text-[10px] font-semibold text-brand-600 dark:text-brand-400 -mt-1">STABLECOIN COMMERCE</span>
            </div>
          </NavLink>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                  }`
                }
              >
                <Icon className="w-[18px] h-[18px]" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="px-3 pb-3">
          <div className="px-3 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-sm font-bold">
                {user?.name?.charAt(0) ?? 'U'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user?.name ?? 'User'}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">{user ? shortHash(user.walletAddress, 6, 4) : ''}</p>
              </div>
            </div>
          </div>
          <button
            onClick={reset}
            className="mt-2 w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-all"
          >
            <LogOut className="w-[18px] h-[18px]" />
            Reset Demo
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 lg:ml-64 pb-20 lg:pb-0">
        <main key={location.pathname} className="animate-fade-in min-h-screen">
          {children}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 z-30">
        <div className="flex items-center justify-around px-2 py-1.5 safe-bottom">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg text-[10px] font-semibold transition-all ${
                    isActive
                      ? 'text-brand-600 dark:text-brand-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
