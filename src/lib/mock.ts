import type { Currency, Transaction, User } from '@/types';

const HEX = '0123456789abcdef';
function randomHex(len: number): string {
  let s = '';
  for (let i = 0; i < len; i++) s += HEX[Math.floor(Math.random() * 16)];
  return s;
}
export const randomWalletAddress = (): string => '0x' + randomHex(40);
export const randomTxHash = (): string => '0x' + randomHex(64);
export const randomBlockNumber = (): number =>
  19_000_000 + Math.floor(Math.random() * 900_000);

export const CURRENCIES: Currency[] = [
  { code: 'PKR', symbol: '₨', name: 'Pakistani Rupee', country: 'Pakistan', flag: '🇵🇰', rateFromUsd: 278.5 },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', country: 'India', flag: '🇮🇳', rateFromUsd: 83.4 },
  { code: 'PHP', symbol: '₱', name: 'Philippine Peso', country: 'Philippines', flag: '🇵🇭', rateFromUsd: 56.8 },
  { code: 'EGP', symbol: 'E£', name: 'Egyptian Pound', country: 'Egypt', flag: '🇪🇬', rateFromUsd: 48.6 },
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', country: 'Nigeria', flag: '🇳🇬', rateFromUsd: 1585 },
  { code: 'BDT', symbol: '৳', name: 'Bangladeshi Taka', country: 'Bangladesh', flag: '🇧🇩', rateFromUsd: 117.5 },
];

export const AED_TO_USD = 0.2723; // 1 AED = 0.2723 USD
export const USDC_TO_USD = 1; // 1:1

export const CIRCLE_FEE_USD = 0.5;
export const CCTP_FEE_USD = 0.15;
export const TOTAL_FEE_AED = (CIRCLE_FEE_USD + CCTP_FEE_USD) / AED_TO_USD;

export const getCurrency = (code: string): Currency =>
  CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];

export const aedToUsdc = (aed: number): number => aed * AED_TO_USD;
export const usdcToCurrency = (usdc: number, code: string): number =>
  usdc * getCurrency(code).rateFromUsd;

export const formatMoney = (amount: number, currency = 'AED', decimals = 2): string => {
  const cur = currency === 'USDC' ? 'USD' : currency;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: cur,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(amount);
  } catch {
    return `${amount.toFixed(decimals)} ${currency}`;
  }
};

export const formatCrypto = (amount: number, symbol = 'USDC'): string =>
  `${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${symbol}`;

export const formatPlain = (amount: number, decimals = 2): string =>
  amount.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export const formatDate = (epoch: number): string =>
  new Date(epoch).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export const formatTime = (epoch: number): string =>
  new Date(epoch).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

export const shortHash = (hash: string, lead = 8, tail = 6): string =>
  hash.length > lead + tail ? `${hash.slice(0, lead)}…${hash.slice(-tail)}` : hash;

export const timeAgo = (epoch: number): string => {
  const diff = Date.now() - epoch;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(epoch);
};

const now = Date.now();
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const mkRecipient = (
  name: string,
  country: string,
  method: string,
  accountLabel: string,
  accountValue: string,
) => ({ name, country, method, accountLabel, accountValue });

export const SEED_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx_001',
    hash: '0x' + 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f9'.slice(0, 64),
    blockNumber: 19_421_883,
    status: 'completed',
    amountAed: 2500,
    amountUsdc: aedToUsdc(2500),
    amountReceived: usdcToCurrency(aedToUsdc(2500), 'PKR'),
    currency: 'PKR',
    recipient: mkRecipient('Imran Khan', 'Pakistan', 'Bank Transfer', 'IBAN', 'PK36SCBL0000001123456702'),
    feeAed: TOTAL_FEE_AED,
    createdAt: now - 2 * HOUR,
    settledAt: now - 2 * HOUR + 8000,
    gasFeeUsdc: 0.0023,
    fromWallet: '0x7a3B9c1F4e2D8a06B5c3F9e1A7b2C4d8E6f0A1b2',
    toWallet: '0x4f2A8c7D9e1B3a05C6d2F8e0A9b1C3d5E7f2A4b6',
    steps: [],
    type: 'remittance',
  },
  {
    id: 'tx_002',
    hash: '0x' + 'b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90'.slice(0, 64),
    blockNumber: 19_421_540,
    status: 'completed',
    amountAed: 5400,
    amountUsdc: aedToUsdc(5400),
    amountReceived: usdcToCurrency(aedToUsdc(5400), 'INR'),
    currency: 'INR',
    recipient: mkRecipient('Priya Sharma', 'India', 'Bank Transfer', 'IFSC + Acct', 'HDFC0001234 / 501000700456789'),
    feeAed: TOTAL_FEE_AED,
    createdAt: now - 6 * HOUR,
    settledAt: now - 6 * HOUR + 7200,
    gasFeeUsdc: 0.0021,
    fromWallet: '0x7a3B9c1F4e2D8a06B5c3F9e1A7b2C4d8E6f0A1b2',
    toWallet: '0x9c4B1d6E2f3A8b17D5e3F9c0A1b2C4d6E8f0A2b3',
    steps: [],
    type: 'remittance',
  },
  {
    id: 'tx_003',
    hash: '0x' + 'c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90'.slice(0, 64),
    blockNumber: 19_421_201,
    status: 'completed',
    amountAed: 1200,
    amountUsdc: aedToUsdc(1200),
    amountReceived: usdcToCurrency(aedToUsdc(1200), 'PHP'),
    currency: 'PHP',
    recipient: mkRecipient('Maria Santos', 'Philippines', 'USDC Wallet', 'Wallet Address', '0x3a5C7e9B1d4F6a8c0E2b4D6f8A0c2E4b6D8f0A2c'),
    feeAed: TOTAL_FEE_AED,
    createdAt: now - 1 * DAY,
    settledAt: now - 1 * DAY + 6400,
    gasFeeUsdc: 0.0019,
    fromWallet: '0x7a3B9c1F4e2D8a06B5c3F9e1A7b2C4d8E6f0A1b2',
    toWallet: '0x3a5C7e9B1d4F6a8c0E2b4D6f8A0c2E4b6D8f0A2c',
    steps: [],
    type: 'remittance',
  },
  {
    id: 'tx_004',
    hash: '0x' + 'd4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90'.slice(0, 64),
    blockNumber: 19_420_880,
    status: 'processing',
    amountAed: 8000,
    amountUsdc: aedToUsdc(8000),
    amountReceived: usdcToCurrency(aedToUsdc(8000), 'EGP'),
    currency: 'EGP',
    recipient: mkRecipient('Ahmed Hassan', 'Egypt', 'Bank Transfer', 'IBAN', 'EG380019000500000000263180002'),
    feeAed: TOTAL_FEE_AED,
    createdAt: now - 18 * HOUR,
    gasFeeUsdc: 0.0024,
    fromWallet: '0x7a3B9c1F4e2D8a06B5c3F9e1A7b2C4d8E6f0A1b2',
    toWallet: '0x5b6C2e8F0a1B3c5D7e9F1a3B5c7D9e1F3a5B7c9D1',
    steps: [],
    type: 'remittance',
  },
  {
    id: 'tx_005',
    hash: '0x' + 'e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90'.slice(0, 64),
    blockNumber: 19_420_510,
    status: 'completed',
    amountAed: 3200,
    amountUsdc: aedToUsdc(3200),
    amountReceived: usdcToCurrency(aedToUsdc(3200), 'PKR'),
    currency: 'PKR',
    recipient: mkRecipient('Fatima Noor', 'Pakistan', 'Bank Transfer', 'IBAN', 'PK24MEZN000000010123456789'),
    feeAed: TOTAL_FEE_AED,
    createdAt: now - 3 * DAY,
    settledAt: now - 3 * DAY + 7600,
    gasFeeUsdc: 0.0022,
    fromWallet: '0x7a3B9c1F4e2D8a06B5c3F9e1A7b2C4d8E6f0A1b2',
    toWallet: '0x6c7D3f9A1b2C4e6F8a0B2d4E6f8A0c2D4e6F8a0B2',
    steps: [],
    type: 'remittance',
  },
  {
    id: 'tx_006',
    hash: '0x' + 'f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90'.slice(0, 64),
    blockNumber: 19_420_120,
    status: 'completed',
    amountAed: 1500,
    amountUsdc: aedToUsdc(1500),
    amountReceived: usdcToCurrency(aedToUsdc(1500), 'BDT'),
    currency: 'BDT',
    recipient: mkRecipient('Rahim Ahmed', 'Bangladesh', 'Bank Transfer', 'Acct No.', '1023456789012'),
    feeAed: TOTAL_FEE_AED,
    createdAt: now - 5 * DAY,
    settledAt: now - 5 * DAY + 6900,
    gasFeeUsdc: 0.002,
    fromWallet: '0x7a3B9c1F4e2D8a06B5c3F9e1A7b2C4d8E6f0A1b2',
    toWallet: '0x7d8E4a0B2c3D5e7F9a1B3c5D7e9F1a3B5c7D9e1F3',
    steps: [],
    type: 'remittance',
  },
  {
    id: 'tx_007',
    hash: '0x' + '0718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90'.slice(0, 64),
    blockNumber: 19_419_700,
    status: 'failed',
    amountAed: 4500,
    amountUsdc: aedToUsdc(4500),
    amountReceived: usdcToCurrency(aedToUsdc(4500), 'NGN'),
    currency: 'NGN',
    recipient: mkRecipient('Chidi Okafor', 'Nigeria', 'Bank Transfer', 'NUBAN', '0123456789'),
    feeAed: TOTAL_FEE_AED,
    createdAt: now - 8 * DAY,
    gasFeeUsdc: 0.0025,
    fromWallet: '0x7a3B9c1F4e2D8a06B5c3F9e1A7b2C4d8E6f0A1b2',
    toWallet: '0x8e9F5b1C3d4E6f8A0b2C4d6E8f0A2b4C6d8E0f2A4',
    steps: [],
    type: 'remittance',
  },
];

export const DEFAULT_USER: User = {
  name: 'Khalid Al Mansoori',
  email: 'khalid@payarc.demo',
  country: 'United Arab Emirates',
  phone: '+971 50 123 4567',
  walletAddress: '0x7a3B9c1F4e2D8a06B5c3F9e1A7b2C4d8E6f0A1b2',
  kycStatus: 'verified',
  createdAt: now - 30 * DAY,
};

export const STARTING_AED_BALANCE = 48_250.0;

export const SETTLEMENT_STEPS = [
  { label: 'Converting AED to USDC', detail: 'Circle minting USDC against AED deposit', durationMs: 1400 },
  { label: 'Settling on Arc blockchain', detail: 'USDC transfer confirmed on Arc', durationMs: 1200 },
  { label: 'CCTP bridging to destination', detail: 'Cross-chain transfer via Circle CCTP', durationMs: 1500 },
  { label: 'Delivering to recipient', detail: 'Local currency payout via Circle Gateway', durationMs: 1100 },
];
