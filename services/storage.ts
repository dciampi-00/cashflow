import { Transaction, FinancialGoal } from '../types';

const STORAGE_KEY = 'patrimonio_flow_data_v1';
const GOALS_KEY = 'patrimonio_flow_goals_v1';

// --- Transactions ---

export const getTransactions = (): Transaction[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to load transactions", e);
    return [];
  }
};

export const saveTransactions = (transactions: Transaction[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (e) {
    console.error("Failed to save transactions", e);
  }
};

export const addTransaction = (transaction: Transaction): Transaction[] => {
  const current = getTransactions();
  const updated = [transaction, ...current];
  saveTransactions(updated);
  return updated;
};

export const deleteTransaction = (id: string): Transaction[] => {
  const current = getTransactions();
  const updated = current.filter(t => t.id !== id);
  saveTransactions(updated);
  return updated;
};

// --- Goals ---

export const getGoals = (): FinancialGoal[] => {
  try {
    const data = localStorage.getItem(GOALS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to load goals", e);
    return [];
  }
};

export const saveGoals = (goals: FinancialGoal[]): void => {
  try {
    localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
  } catch (e) {
    console.error("Failed to save goals", e);
  }
};

export const addGoal = (goal: FinancialGoal): FinancialGoal[] => {
  const current = getGoals();
  const updated = [...current, goal];
  saveGoals(updated);
  return updated;
};

export const updateGoal = (updatedGoal: FinancialGoal): FinancialGoal[] => {
  const current = getGoals();
  const updated = current.map(g => g.id === updatedGoal.id ? updatedGoal : g);
  saveGoals(updated);
  return updated;
};

export const deleteGoal = (id: string): FinancialGoal[] => {
  const current = getGoals();
  const updated = current.filter(g => g.id !== id);
  saveGoals(updated);
  return updated;
};