export type TxStatus = 'completed' | 'processing' | 'pending' | 'failed';

export interface Currency {
  code: string;
  symbol: string;
  name: string;
  country: string;
  flag: string;
  rateFromUsd: number; // 1 USD = rateFromUsd of this currency
}

export interface Recipient {
  name: string;
  country: string;
  method: string; // "Bank Transfer" | "USDC Wallet"
  accountLabel: string; // "IBAN" | "Wallet Address"
  accountValue: string;
}

export interface Transaction {
  id: string;
  hash: string;
  blockNumber: number;
  status: TxStatus;
  amountAed: number;
  amountUsdc: number;
  amountReceived: number;
  currency: string;
  recipient: Recipient;
  feeAed: number;
  createdAt: number; // epoch ms
  settledAt?: number;
  gasFeeUsdc: number;
  fromWallet: string;
  toWallet: string;
  steps: SettlementStep[];
  type: 'remittance' | 'payroll';
}

export interface SettlementStep {
  label: string;
  detail: string;
  durationMs: number;
}

export interface PayrollItem {
  id: string;
  name: string;
  country: string;
  currency: string;
  amountAed: number;
  status: TxStatus;
  hash?: string;
}

export interface User {
  name: string;
  email: string;
  country: string;
  phone: string;
  walletAddress: string;
  kycStatus: 'pending' | 'verified';
  createdAt: number;
}

export interface WalletState {
  aedBalance: number;
}

export interface MonthlyStat {
  totalSent: number;
  avgSettlementSec: number;
  feesSavedVsBanks: number;
}
