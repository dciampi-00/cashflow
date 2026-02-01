import React, { useState } from 'react';
import { FinancialGoal, GoalType } from '../types';
import { Target, X, Wallet, PiggyBank, Save } from 'lucide-react';

interface GoalFormProps {
  onSave: (g: FinancialGoal) => void;
  onClose: () => void;
  initialData?: FinancialGoal;
}

const GoalForm: React.FC<GoalFormProps> = ({ onSave, onClose, initialData }) => {
  const [name, setName] = useState(initialData?.name || '');
  const [targetAmount, setTargetAmount] = useState(initialData?.targetAmount.toString() || '');
  const [currentAmount, setCurrentAmount] = useState(initialData?.currentAmount.toString() || '0');
  const [deadline, setDeadline] = useState(initialData?.deadline || '');
  const [color, setColor] = useState(initialData?.color || '#3b82f6');
  const [type, setType] = useState<GoalType>(initialData?.type || 'savings');

  const isEditing = !!initialData;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !targetAmount || !deadline) return;

    const goalToSave: FinancialGoal = {
      id: initialData?.id || crypto.randomUUID(), // Keep ID if editing, generate new if adding
      name,
      targetAmount: parseFloat(targetAmount),
      currentAmount: type === 'net_worth' ? 0 : parseFloat(currentAmount),
      deadline,
      color,
      type
    };

    onSave(goalToSave);
    onClose();
  };

  const colors = [
    '#3b82f6', // Blue
    '#10b981', // Emerald
    '#ef4444', // Red
    '#f59e0b', // Amber
    '#8b5cf6', // Violet
    '#ec4899', // Pink
  ];

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-surface border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl p-6 relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white"
        >
          <X size={24} />
        </button>
        
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <Target className="text-secondary" />
          {isEditing ? 'Modifica Obiettivo' : 'Nuovo Obiettivo'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Type Selector - Disable changing type during edit to prevent logic errors */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <button
                type="button"
                disabled={isEditing}
                onClick={() => setType('savings')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                    type === 'savings' 
                    ? 'bg-blue-500/20 border-blue-500 text-white' 
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800'
                } ${isEditing ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
                <PiggyBank size={24} className="mb-2" />
                <span className="text-xs font-bold">Risparmio (Manuale)</span>
            </button>
            <button
                type="button"
                disabled={isEditing}
                onClick={() => setType('net_worth')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                    type === 'net_worth' 
                    ? 'bg-emerald-500/20 border-emerald-500 text-white' 
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800'
                } ${isEditing ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
                <Wallet size={24} className="mb-2" />
                <span className="text-xs font-bold">Patrimonio (Auto)</span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Nome Obiettivo</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-secondary focus:outline-none"
              placeholder={type === 'net_worth' ? "Es. Raggiungere 100k" : "Es. Viaggio in Giappone"}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className={type === 'net_worth' ? 'col-span-2' : ''}>
              <label className="block text-xs font-medium text-slate-400 mb-1">Target (€)</label>
              <input
                type="number"
                required
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-secondary focus:outline-none"
                placeholder="0.00"
              />
            </div>
            
            {type === 'savings' && (
                <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Già Risparmiato (€)</label>
                <input
                    type="number"
                    value={currentAmount}
                    onChange={(e) => setCurrentAmount(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-secondary focus:outline-none"
                    placeholder="0.00"
                />
                </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Data Obiettivo</label>
            <input
              type="date"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-secondary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">Colore Etichetta</label>
            <div className="flex gap-2">
              {colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full border-2 ${color === c ? 'border-white' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-secondary hover:bg-emerald-600 text-white font-bold py-3 rounded-lg transition-colors mt-6 flex items-center justify-center gap-2"
          >
            <Save size={18} />
            {isEditing ? 'Salva Modifiche' : 'Crea Obiettivo'}
          </button>

        </form>
      </div>
    </div>
  );
};

export default GoalForm;