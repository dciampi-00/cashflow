import React, { useState, useEffect } from 'react';
import { LayoutDashboard, List, MessageSquareText, Menu, X, Target } from 'lucide-react';
import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import TransactionForm from './components/TransactionForm';
import AIAdvisor from './components/AIAdvisor';
import GoalsView from './components/GoalsView';
import { Transaction, AppView, FinancialGoal } from './types';
import { 
    getTransactions, addTransaction, deleteTransaction, 
    getGoals, addGoal, updateGoal, deleteGoal 
} from './services/storage';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.DASHBOARD);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setTransactions(getTransactions());
    setGoals(getGoals());
  }, []);

  // --- Transactions Logic ---
  const handleAddTransaction = (t: Transaction) => {
    const updated = addTransaction(t);
    setTransactions(updated);
  };

  const handleDeleteTransaction = (id: string) => {
    // Confirmation handled in child component
    const updated = deleteTransaction(id);
    setTransactions(updated);
  };

  // --- Goals Logic ---
  const handleAddGoal = (g: FinancialGoal) => {
    const updated = addGoal(g);
    setGoals(updated);
  };

  const handleUpdateGoal = (g: FinancialGoal) => {
    const updated = updateGoal(g);
    setGoals(updated);
  };

  const handleDeleteGoal = (id: string) => {
    const updated = deleteGoal(id);
    setGoals(updated);
  };

  const NavItem = ({ target, icon, label }: { target: AppView, icon: React.ReactNode, label: string }) => (
    <button
      onClick={() => {
        setView(target);
        setMobileMenuOpen(false);
      }}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all w-full text-left font-medium ${
        view === target 
          ? 'bg-primary text-white shadow-lg shadow-blue-500/20' 
          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-background text-slate-200 flex flex-col md:flex-row font-sans selection:bg-primary selection:text-white">
      
      {/* Mobile Header */}
      <div className="md:hidden bg-slate-900 p-4 border-b border-slate-800 flex justify-between items-center sticky top-0 z-40">
        <h1 className="text-xl font-bold text-white tracking-tight">Cash<span className="text-primary">flow</span></h1>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-slate-300">
            {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed md:sticky top-0 left-0 h-screen w-64 bg-slate-900 border-r border-slate-800 p-6 z-50 transition-transform duration-300 ease-in-out
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="mb-10 hidden md:block">
           <h1 className="text-2xl font-bold text-white tracking-tight">Cash<span className="text-primary">flow</span></h1>
        </div>

        <nav className="space-y-2">
          <NavItem target={AppView.DASHBOARD} icon={<LayoutDashboard size={20} />} label="Dashboard" />
          <NavItem target={AppView.TRANSACTIONS} icon={<List size={20} />} label="Transazioni" />
          <NavItem target={AppView.GOALS} icon={<Target size={20} />} label="Obiettivi" />
          <NavItem target={AppView.ADVISOR} icon={<MessageSquareText size={20} />} label="AI Advisor" />
        </nav>

        <div className="absolute bottom-6 left-6 right-6 p-4 bg-slate-800 rounded-xl border border-slate-700">
            <p className="text-xs text-slate-400 mb-2">Stato IA</p>
            <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
                <span className="text-sm font-medium text-emerald-400">Gemini Online</span>
            </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
        {view === AppView.DASHBOARD && (
            <Dashboard 
                transactions={transactions} 
                goals={goals}
                onAddClick={() => setShowForm(true)} 
                onViewGoals={() => setView(AppView.GOALS)}
            />
        )}
        
        {view === AppView.TRANSACTIONS && (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-white">Storico Transazioni</h2>
                    <button 
                      onClick={() => setShowForm(true)}
                      className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      + Aggiungi
                    </button>
                </div>
                <TransactionList 
                    transactions={transactions} 
                    onDelete={handleDeleteTransaction}
                />
            </div>
        )}

        {view === AppView.GOALS && (
            <GoalsView 
                goals={goals}
                transactions={transactions}
                onAddGoal={handleAddGoal}
                onUpdateGoal={handleUpdateGoal}
                onDeleteGoal={handleDeleteGoal}
            />
        )}

        {view === AppView.ADVISOR && (
            <div className="max-w-3xl mx-auto h-full">
                <h2 className="text-2xl font-bold text-white mb-6">Consulente Finanziario IA</h2>
                <AIAdvisor transactions={transactions} goals={goals} />
            </div>
        )}
      </main>

      {/* Modals */}
      {showForm && (
        <TransactionForm onAdd={handleAddTransaction} onClose={() => setShowForm(false)} />
      )}
      
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div 
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default App;