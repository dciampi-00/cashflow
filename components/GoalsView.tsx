import React, { useMemo, useState } from 'react';
import { FinancialGoal, Transaction } from '../types';
import { Target, Plus, Trash2, Edit2, TrendingUp, Calendar, Wallet } from 'lucide-react';
import GoalForm from './GoalForm';

interface GoalsViewProps {
  goals: FinancialGoal[];
  transactions: Transaction[];
  onAddGoal: (g: FinancialGoal) => void;
  onUpdateGoal: (g: FinancialGoal) => void;
  onDeleteGoal: (id: string) => void;
}

const GoalsView: React.FC<GoalsViewProps> = ({ goals, transactions, onAddGoal, onUpdateGoal, onDeleteGoal }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<FinancialGoal | undefined>(undefined);

  // Calculate Net Worth from transactions for Auto-goals
  const currentNetWorth = useMemo(() => {
    let income = 0;
    let expenses = 0;
    transactions.forEach(t => {
      if (t.type === 'income') income += t.amount;
      if (t.type === 'expense') expenses += t.amount;
    });
    return income - expenses;
  }, [transactions]);

  const calculateProgress = (goal: FinancialGoal) => {
    const current = goal.type === 'net_worth' ? currentNetWorth : goal.currentAmount;
    return Math.min(Math.round((current / goal.targetAmount) * 100), 100);
  };

  const handleUpdateAmount = (goal: FinancialGoal, amountStr: string) => {
    const val = parseFloat(amountStr);
    if (!isNaN(val)) {
        onUpdateGoal({ ...goal, currentAmount: val });
    }
  };

  const handleEditClick = (goal: FinancialGoal) => {
    setEditingGoal(goal);
    setShowForm(true);
  };

  const handleAddNewClick = () => {
    setEditingGoal(undefined);
    setShowForm(true);
  };

  const handleFormSave = (goal: FinancialGoal) => {
    if (editingGoal) {
        onUpdateGoal(goal);
    } else {
        onAddGoal(goal);
    }
    setShowForm(false);
    setEditingGoal(undefined);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingGoal(undefined);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
            <h2 className="text-2xl font-bold text-white">Obiettivi Finanziari</h2>
            <p className="text-slate-400">Imposta e monitora i tuoi traguardi di risparmio.</p>
        </div>
        <button 
          onClick={handleAddNewClick}
          className="bg-secondary hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
        >
          <Plus size={18} />
          Nuovo Obiettivo
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="bg-surface rounded-2xl border border-slate-700 p-12 text-center">
            <div className="bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="text-slate-500" size={32} />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">Nessun obiettivo impostato</h3>
            <p className="text-slate-400 max-w-sm mx-auto mb-6">
                Definire obiettivi chiari è il primo passo per raggiungerli. Crea il tuo primo salvadanaio virtuale.
            </p>
            <button 
                onClick={handleAddNewClick}
                className="text-secondary hover:text-emerald-400 font-medium"
            >
                Inizia ora &rarr;
            </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {goals.map(goal => {
                const progress = calculateProgress(goal);
                const current = goal.type === 'net_worth' ? currentNetWorth : goal.currentAmount;
                const isNetWorth = goal.type === 'net_worth';

                return (
                    <div key={goal.id} className="bg-surface rounded-2xl border border-slate-700 p-6 flex flex-col relative overflow-hidden group">
                        <div 
                            className="absolute top-0 left-0 w-1 h-full" 
                            style={{ backgroundColor: goal.color }}
                        />
                        
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    {isNetWorth && <Wallet size={14} className="text-emerald-400" />}
                                    <h3 className="text-lg font-bold text-white">{goal.name}</h3>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <Calendar size={12} />
                                    <span>Target: {new Date(goal.deadline).toLocaleDateString()}</span>
                                    {isNetWorth && <span className="bg-slate-800 px-1 rounded text-emerald-400 font-bold">AUTO</span>}
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                <button 
                                    onClick={() => handleEditClick(goal)}
                                    className="text-slate-600 hover:text-blue-400 transition-colors p-2 rounded-full hover:bg-slate-800"
                                    title="Modifica"
                                >
                                    <Edit2 size={16} />
                                </button>
                                <button 
                                    onClick={() => {
                                        if(window.confirm('Eliminare questo obiettivo?')) onDeleteGoal(goal.id);
                                    }}
                                    className="text-slate-600 hover:text-red-400 transition-colors p-2 rounded-full hover:bg-slate-800"
                                    title="Elimina"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>

                        <div className="mb-6">
                            <div className="flex justify-between items-end mb-2">
                                <span className="text-3xl font-bold text-white">
                                    {progress}%
                                </span>
                                <div className="text-right">
                                    <span className="text-sm text-slate-400">Mancano</span>
                                    <p className="font-medium text-slate-200">
                                        € {Math.max(0, goal.targetAmount - current).toLocaleString('it-IT')}
                                    </p>
                                </div>
                            </div>
                            <div className="w-full bg-slate-900 rounded-full h-3 overflow-hidden">
                                <div 
                                    className="h-full rounded-full transition-all duration-500"
                                    style={{ width: `${progress}%`, backgroundColor: goal.color }}
                                />
                            </div>
                        </div>

                        <div className="mt-auto pt-4 border-t border-slate-700/50 flex items-center justify-between">
                            <div className="flex flex-col">
                                <label className="text-xs text-slate-500 mb-1">
                                    {isNetWorth ? 'Patrimonio Attuale' : 'Attuale (€)'}
                                </label>
                                {isNetWorth ? (
                                    <span className="text-sm font-bold text-white">€ {current.toLocaleString('it-IT')}</span>
                                ) : (
                                    <input 
                                        type="number" 
                                        value={goal.currentAmount}
                                        onChange={(e) => handleUpdateAmount(goal, e.target.value)}
                                        className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm text-white w-24 focus:ring-1 focus:ring-blue-500 outline-none"
                                    />
                                )}
                            </div>
                            <div className="text-right">
                                <span className="text-xs text-slate-500 block">Obiettivo</span>
                                <span className="text-sm font-medium text-white">€ {goal.targetAmount.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                )
            })}
        </div>
      )}

      {showForm && (
        <GoalForm 
            onSave={handleFormSave} 
            onClose={handleFormClose} 
            initialData={editingGoal}
        />
      )}
    </div>
  );
};

export default GoalsView;