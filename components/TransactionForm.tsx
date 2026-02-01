import React, { useState } from 'react';
import { Transaction, TransactionType, AccountType } from '../types';
import { PlusCircle, X, CreditCard } from 'lucide-react';

interface TransactionFormProps {
  onAdd: (t: Transaction) => void;
  onClose: () => void;
}

const TransactionForm: React.FC<TransactionFormProps> = ({ onAdd, onClose }) => {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState('Generale');
  const [account, setAccount] = useState<AccountType>('N26');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Validation: Description is now optional, only amount is strictly required
    if (!amount) return;

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      date,
      amount: parseFloat(amount),
      type,
      category,
      description: description.trim() || '', // Allow empty description
      account
    };

    onAdd(newTransaction);
    onClose();
  };

  const categories = {
    income: ['Stipendio', 'Freelance', 'Dividendi', 'Altro'],
    expense: ['Casa', 'Cibo', 'Trasporti', 'Svago', 'Salute', 'Altro'],
    investment: ['Azioni', 'ETF', 'Crypto', 'Fondo Pensione', 'Immobiliare'],
    savings: ['Fondo Emergenza', 'Accantonamento Tasse', 'Progetti Futuri', 'Liquidità Extra']
  };

  const accounts: AccountType[] = ['N26', 'Wise', 'Banca del Valdarno BCC', 'Contanti/Altro'];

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
          <PlusCircle className="text-primary" />
          Nuova Transazione
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Type Selection */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-900 rounded-lg">
            {(['income', 'expense', 'investment', 'savings'] as TransactionType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => { setType(t); setCategory(categories[t][0]); }}
                className={`py-2 px-1 text-sm font-medium rounded-md capitalize transition-colors ${
                  type === t 
                    ? t === 'income' ? 'bg-emerald-500/20 text-emerald-400' 
                    : t === 'expense' ? 'bg-red-500/20 text-red-400' 
                    : t === 'investment' ? 'bg-blue-500/20 text-blue-400'
                    : 'bg-violet-500/20 text-violet-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t === 'income' ? 'Entrata' : t === 'expense' ? 'Uscita' : t === 'investment' ? 'Investimento' : 'Risparmio'}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Importo (€)</label>
            <input
              type="number"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-primary focus:outline-none"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Descrizione <span className="text-slate-600 font-normal">(Opzionale)</span></label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-primary focus:outline-none"
              placeholder="Es. Spesa settimanale"
            />
          </div>

          {/* Account Selector */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1 flex items-center gap-1">
                <CreditCard size={12}/> Conto
            </label>
            <select
                value={account}
                onChange={(e) => setAccount(e.target.value as AccountType)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-primary focus:outline-none appearance-none"
            >
                {accounts.map(acc => <option key={acc} value={acc}>{acc}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Categoria</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-primary focus:outline-none appearance-none"
              >
                {categories[type].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Data</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-primary hover:bg-blue-600 text-white font-bold py-3 rounded-lg transition-colors mt-6"
          >
            Salva Transazione
          </button>

        </form>
      </div>
    </div>
  );
};

export default TransactionForm;