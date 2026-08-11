import { createContext, useContext, useReducer, useEffect, useCallback, type ReactNode } from 'react';
import type { Transaction, User, PayrollItem, MonthlyStat, TxStatus } from '@/types';
import {
  DEFAULT_USER,
  SEED_TRANSACTIONS,
  STARTING_AED_BALANCE,
  randomTxHash,
  randomBlockNumber,
  randomWalletAddress,
  aedToUsdc,
  usdcToCurrency,
  getCurrency,
  CIRCLE_FEE_USD,
  CCTP_FEE_USD,
  AED_TO_USD,
} from '@/lib/mock';

interface AppState {
  user: User | null;
  isOnboarded: boolean;
  transactions: Transaction[];
  aedBalance: number;
  payrollItems: PayrollItem[];
  monthlyStat: MonthlyStat;
}

type Action =
  | { type: 'ONBOARD'; user: User }
  | { type: 'ADD_TRANSACTION'; tx: Transaction }
  | { type: 'UPDATE_TX_STATUS'; id: string; status: TxStatus; settledAt?: number }
  | { type: 'SET_PAYROLL'; items: PayrollItem[] }
  | { type: 'UPDATE_PAYROLL_ITEM'; id: string; status: TxStatus; hash?: string }
  | { type: 'DEDUCT_BALANCE'; amount: number }
  | { type: 'RESET' };

const initialState: AppState = {
  user: null,
  isOnboarded: false,
  transactions: SEED_TRANSACTIONS,
  aedBalance: STARTING_AED_BALANCE,
  payrollItems: [],
  monthlyStat: { totalSent: 0, avgSettlementSec: 7.2, feesSavedVsBanks: 0 },
};

function computeMonthlyStat(transactions: Transaction[]): MonthlyStat {
  const now = Date.now();
  const monthAgo = now - 30 * 24 * 3600_000;
  const monthTx = transactions.filter((t) => t.createdAt >= monthAgo && t.status === 'completed');
  const totalSent = monthTx.reduce((s, t) => s + t.amountAed, 0);
  const settled = monthTx.filter((t) => t.settledAt);
  const avgSettleMs = settled.length
    ? settled.reduce((s, t) => s + ((t.settledAt! - t.createdAt)), 0) / settled.length
    : 7200;
  // banks charge ~AED 25-50 flat + ~2.5% spread; we charge ~AED 1.84 flat
  const bankFee = monthTx.reduce((s, t) => s + t.amountAed * 0.025 + 35, 0);
  const ourFee = monthTx.reduce((s, t) => s + t.feeAed, 0);
  return {
    totalSent,
    avgSettlementSec: Math.round((avgSettleMs / 1000) * 10) / 10,
    feesSavedVsBanks: Math.round((bankFee - ourFee) * 100) / 100,
  };
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ONBOARD':
      return { ...state, user: action.user, isOnboarded: true };
    case 'ADD_TRANSACTION': {
      const transactions = [action.tx, ...state.transactions];
      return { ...state, transactions, monthlyStat: computeMonthlyStat(transactions) };
    }
    case 'UPDATE_TX_STATUS': {
      const transactions = state.transactions.map((t) =>
        t.id === action.id
          ? { ...t, status: action.status, settledAt: action.settledAt ?? t.settledAt }
          : t,
      );
      return { ...state, transactions, monthlyStat: computeMonthlyStat(transactions) };
    }
    case 'SET_PAYROLL':
      return { ...state, payrollItems: action.items };
    case 'UPDATE_PAYROLL_ITEM':
      return {
        ...state,
        payrollItems: state.payrollItems.map((p) =>
          p.id === action.id ? { ...p, status: action.status, hash: action.hash ?? p.hash } : p,
        ),
      };
    case 'DEDUCT_BALANCE':
      return { ...state, aedBalance: Math.max(0, state.aedBalance - action.amount) };
    case 'RESET':
      return { ...initialState, monthlyStat: computeMonthlyStat(SEED_TRANSACTIONS) };
    default:
      return state;
  }
}

interface AppContextValue extends AppState {
  onboard: (user: User) => void;
  addTransaction: (tx: Transaction) => void;
  updateTxStatus: (id: string, status: TxStatus, settledAt?: number) => void;
  setPayroll: (items: PayrollItem[]) => void;
  updatePayrollItem: (id: string, status: TxStatus, hash?: string) => void;
  deductBalance: (amount: number) => void;
  reset: () => void;
  createTransaction: (params: CreateTxParams) => Transaction;
  computeFeeBreakdown: (amountAed: number, currencyCode: string) => FeeBreakdown;
}

export interface FeeBreakdown {
  amountAed: number;
  amountUsdc: number;
  circleFeeUsd: number;
  cctpFeeUsd: number;
  totalFeeUsd: number;
  circleFeeAed: number;
  cctpFeeAed: number;
  totalFeeAed: number;
  receiveUsdc: number;
  amountReceived: number;
  currency: string;
  rate: string;
}

export interface CreateTxParams {
  amountAed: number;
  currency: string;
  recipient: Transaction['recipient'];
  type?: 'remittance' | 'payroll';
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState, (s) => ({
    ...s,
    monthlyStat: computeMonthlyStat(s.transactions),
  }));

  const onboard = useCallback((user: User) => dispatch({ type: 'ONBOARD', user }), []);
  const addTransaction = useCallback((tx: Transaction) => dispatch({ type: 'ADD_TRANSACTION', tx }), []);
  const updateTxStatus = useCallback(
    (id: string, status: TxStatus, settledAt?: number) =>
      dispatch({ type: 'UPDATE_TX_STATUS', id, status, settledAt }),
    [],
  );
  const setPayroll = useCallback((items: PayrollItem[]) => dispatch({ type: 'SET_PAYROLL', items }), []);
  const updatePayrollItem = useCallback(
    (id: string, status: TxStatus, hash?: string) =>
      dispatch({ type: 'UPDATE_PAYROLL_ITEM', id, status, hash }),
    [],
  );
  const deductBalance = useCallback((amount: number) => dispatch({ type: 'DEDUCT_BALANCE', amount }), []);
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  const computeFeeBreakdown = useCallback(
    (amountAed: number, currencyCode: string): FeeBreakdown => {
      const amountUsdc = aedToUsdc(amountAed);
      const circleFeeUsd = CIRCLE_FEE_USD;
      const cctpFeeUsd = CCTP_FEE_USD;
      const totalFeeUsd = circleFeeUsd + cctpFeeUsd;
      const circleFeeAed = circleFeeUsd / AED_TO_USD;
      const cctpFeeAed = cctpFeeUsd / AED_TO_USD;
      const totalFeeAed = totalFeeUsd / AED_TO_USD;
      const receiveUsdc = amountUsdc - totalFeeUsd;
      const cur = getCurrency(currencyCode);
      const amountReceived = receiveUsdc * cur.rateFromUsd;
      const rate = `1 AED = ${(AED_TO_USD * cur.rateFromUsd).toFixed(2)} ${currencyCode}`;
      return {
        amountAed,
        amountUsdc,
        circleFeeUsd,
        cctpFeeUsd,
        totalFeeUsd,
        circleFeeAed,
        cctpFeeAed,
        totalFeeAed,
        receiveUsdc,
        amountReceived,
        currency: currencyCode,
        rate,
      };
    },
    [],
  );

  const createTransaction = useCallback((params: CreateTxParams): Transaction => {
    const breakdown = computeFeeBreakdown(params.amountAed, params.currency);
    const fromWallet = state.user?.walletAddress ?? randomWalletAddress();
    return {
      id: 'tx_' + Math.random().toString(36).slice(2, 10),
      hash: randomTxHash(),
      blockNumber: randomBlockNumber(),
      status: 'processing',
      amountAed: params.amountAed,
      amountUsdc: breakdown.amountUsdc,
      amountReceived: breakdown.amountReceived,
      currency: params.currency,
      recipient: params.recipient,
      feeAed: breakdown.totalFeeAed,
      createdAt: Date.now(),
      gasFeeUsdc: 0.002 + Math.random() * 0.0008,
      fromWallet,
      toWallet: params.recipient.method === 'USDC Wallet' ? params.recipient.accountValue : randomWalletAddress(),
      steps: [],
      type: params.type ?? 'remittance',
    };
  }, [computeFeeBreakdown, state.user]);

  // Auto-promote processing transactions to completed after a delay (for history realism)
  useEffect(() => {
    const processing = state.transactions.filter((t) => t.status === 'processing');
    if (processing.length === 0) return;
    const timers = processing.map((t) =>
      setTimeout(
        () => updateTxStatus(t.id, 'completed', t.createdAt + 6000 + Math.random() * 3000),
        9000,
      ),
    );
    return () => timers.forEach(clearTimeout);
  }, [state.transactions, updateTxStatus]);

  const value: AppContextValue = {
    ...state,
    onboard,
    addTransaction,
    updateTxStatus,
    setPayroll,
    updatePayrollItem,
    deductBalance,
    reset,
    createTransaction,
    computeFeeBreakdown,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
