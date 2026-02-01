
export type TransactionType = 'income' | 'expense' | 'investment' | 'savings';

export type AccountType = 'N26' | 'Wise' | 'Banca del Valdarno BCC' | 'Contanti/Altro';

export interface Transaction {
  id: string;
  date: string; // ISO date string YYYY-MM-DD
  amount: number;
  type: TransactionType;
  category: string;
  description: string;
  account: AccountType;
}

export type GoalType = 'savings' | 'net_worth';

export interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number; // Ignored if type is 'net_worth' (calculated dynamically)
  deadline: string;
  color: string;
  type?: GoalType; // Optional for backward compatibility, defaults to 'savings'
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  totalInvested: number;
  totalSavings: number; // Explicit savings transactions
  wealthGrowthRate: number; // (Savings + Invested) / Income * 100
  currentBalance: number; // Calculated from total history
}

export interface ChartDataPoint {
  name: string;
  value: number;
  fill?: string;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  TRANSACTIONS = 'TRANSACTIONS',
  GOALS = 'GOALS',
  ADVISOR = 'ADVISOR'
}
