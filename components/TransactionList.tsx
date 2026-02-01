import React from 'react';
import { Transaction } from '../types';
import { Trash2, TrendingUp, TrendingDown, PiggyBank, Download, Wallet } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}

const TransactionList: React.FC<TransactionListProps> = ({ transactions, onDelete }) => {

  const downloadCSV = () => {
    if (transactions.length === 0) return;

    // Define headers
    const headers = ['ID', 'Data', 'Tipo', 'Categoria', 'Descrizione', 'Conto', 'Importo'];
    
    // Convert data to CSV rows
    const csvContent = [
      headers.join(','), // Header row
      ...transactions.map(t => {
        // Handle fields that might contain commas by wrapping in quotes
        const description = `"${(t.description || '').replace(/"/g, '""')}"`;
        const category = `"${t.category.replace(/"/g, '""')}"`;
        return [
            t.id,
            t.date,
            t.type,
            category,
            description,
            t.account,
            t.amount
        ].join(',');
      })
    ].join('\n');

    // Create a Blob with UTF-8 BOM for Excel compatibility
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // Create download link
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `transazioni_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getTransactionIcon = (type: string) => {
    switch(type) {
      case 'income':
        return <TrendingUp size={18} />;
      case 'expense':
        return <TrendingDown size={18} />;
      case 'investment':
        return <Wallet size={18} />;
      case 'savings':
        return <PiggyBank size={18} />;
      default:
        return <TrendingUp size={18} />;
    }
  };

  const getTypeStyles = (type: string) => {
    switch(type) {
        case 'income': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
        case 'expense': return 'bg-red-500/10 text-red-400 border-red-500/20';
        case 'investment': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
        case 'savings': return 'bg-violet-500/10 text-violet-400 border-violet-500/20';
        default: return 'bg-slate-700 text-slate-300';
    }
  };

  return (
    <div className="bg-surface rounded-2xl border border-slate-700 overflow-hidden shadow-sm">
      <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-900/50">
        <h3 className="text-slate-300 font-medium">Elenco Movimenti</h3>
        {transactions.length > 0 && (
            <button 
                onClick={downloadCSV}
                className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400 hover:text-emerald-300 transition-colors border border-emerald-500/30 px-3 py-1.5 rounded-lg hover:bg-emerald-500/10"
            >
                <Download size={14} />
                Esporta CSV
            </button>
        )}
      </div>

      {transactions.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <p>Nessuna transazione registrata.</p>
          <p className="text-sm mt-2">Usa il tasto "+" per aggiungere i tuoi primi movimenti.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-900 text-slate-200 uppercase font-medium">
                <tr>
                <th className="px-6 py-4">Data</th>
                <th className="px-6 py-4">Tipo</th>
                <th className="px-6 py-4">Conto</th>
                <th className="px-6 py-4">Categoria</th>
                <th className="px-6 py-4">Descrizione</th>
                <th className="px-6 py-4 text-right">Importo</th>
                <th className="px-6 py-4 text-center">Azioni</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
                {transactions.map((t) => (
                <tr key={t.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">{t.date}</td>
                    <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-full border ${getTypeStyles(t.type)}`}>
                                {getTransactionIcon(t.type)}
                            </div>
                            <span className="font-medium text-slate-300 capitalize hidden md:block">
                                {t.type === 'income' ? 'Entrata' : 
                                 t.type === 'expense' ? 'Uscita' : 
                                 t.type === 'investment' ? 'Invest.' : 'Risparmio'}
                            </span>
                        </div>
                    </td>
                    <td className="px-6 py-4">
                        <span className="text-slate-200 font-medium">{t.account || 'N/A'}</span>
                    </td>
                    <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-md bg-slate-800 text-xs border border-slate-600">
                        {t.category}
                    </span>
                    </td>
                    <td className="px-6 py-4 text-white">
                        {t.description ? t.description : <span className="text-slate-600 italic text-xs">-</span>}
                    </td>
                    <td className={`px-6 py-4 text-right font-bold ${
                    t.type === 'income' ? 'text-emerald-400' : 
                    t.type === 'expense' ? 'text-white' : 
                    t.type === 'investment' ? 'text-blue-400' : 'text-violet-400'
                    }`}>
                    {t.type === 'expense' ? '-' : '+'} € {t.amount.toLocaleString('it-IT', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 text-center">
                    <button 
                        onClick={() => {
                            if(confirm('Eliminare definitivamente questa transazione?')) {
                                onDelete(t.id);
                            }
                        }}
                        className="text-slate-500 hover:text-red-400 transition-colors p-2 hover:bg-slate-800 rounded-full"
                        title="Elimina"
                    >
                        <Trash2 size={18} />
                    </button>
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
      )}
    </div>
  );
};

export default TransactionList;