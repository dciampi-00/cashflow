import React, { useMemo, useState } from 'react';
import { Transaction, FinancialSummary, FinancialGoal } from '../types';
import StatsCard from './StatsCard';
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  PiggyBank, 
  PieChart as PieIcon,
  Activity,
  Target,
  ArrowRight,
  Flag,
  Percent
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';

interface DashboardProps {
  transactions: Transaction[];
  goals: FinancialGoal[];
  onAddClick: () => void;
  onViewGoals: () => void;
}

const COLORS = ['#ef4444', '#3b82f6', '#8b5cf6', '#10b981']; // Red (Exp), Blue (Inv), Violet (Sav), Green (Rest)
const PERIODS = ['3M', '6M', '1Y', 'ALL'];

type GrowthPeriod = '1M' | '3M' | '6M' | '1Y' | 'ALL';

const Dashboard: React.FC<DashboardProps> = ({ transactions, goals, onAddClick, onViewGoals }) => {
  const [period, setPeriod] = useState('6M'); // For the chart
  const [growthPeriod, setGrowthPeriod] = useState<GrowthPeriod>('1M'); // For the growth stats card

  const summary: FinancialSummary = useMemo(() => {
    let income = 0;
    let expenses = 0;
    let invested = 0;
    let explicitSavings = 0;

    transactions.forEach(t => {
      if (t.type === 'income') income += t.amount;
      if (t.type === 'expense') expenses += t.amount;
      if (t.type === 'investment') invested += t.amount;
      if (t.type === 'savings') explicitSavings += t.amount;
    });

    // NUOVA LOGICA: 4 Azioni
    // Entrate, Spese, Investimenti, Risparmio (Esplicito)
    
    // % risparmiata e investita (rispetto alle entrate)
    const wealthAllocated = explicitSavings + invested;
    const wealthAllocationRate = income > 0 ? (wealthAllocated / income) * 100 : 0;
    
    // Patrimonio Netto Totale (sommatoria storica)
    const totalAccumulatedWealth = explicitSavings + invested; 

    return {
      totalIncome: income,
      totalExpenses: expenses,
      totalInvested: invested,
      totalSavings: explicitSavings,
      netSavings: explicitSavings, 
      wealthGrowthRate: wealthAllocationRate,
      investmentRate: 0,
      currentBalance: totalAccumulatedWealth
    };
  }, [transactions]);

  // Calculate Wealth Growth Percentage based on selected interval
  const wealthGrowthPercentage = useMemo(() => {
    const now = new Date();
    let pastDate = new Date();

    // Determine the cutoff date based on dropdown selection
    switch (growthPeriod) {
        case '1M': pastDate.setMonth(now.getMonth() - 1); break;
        case '3M': pastDate.setMonth(now.getMonth() - 3); break;
        case '6M': pastDate.setMonth(now.getMonth() - 6); break;
        case '1Y': pastDate.setFullYear(now.getFullYear() - 1); break;
        case 'ALL': pastDate = new Date(0); break; // Epoch
    }

    // Calculate Wealth at Past Date
    // Wealth = Sum of (Investment + Savings) transactions occurring BEFORE pastDate
    const pastWealth = transactions
        .filter(t => new Date(t.date) < pastDate)
        .reduce((acc, t) => {
            if (t.type === 'investment' || t.type === 'savings') return acc + t.amount;
            return acc;
        }, 0);

    const currentWealth = summary.currentBalance;

    // Formula: ((Current - Previous) / Previous) * 100
    if (pastWealth === 0) {
        return currentWealth > 0 ? 100 : 0; // If started from 0, assume 100% growth if we have money now
    }

    return ((currentWealth - pastWealth) / pastWealth) * 100;

  }, [transactions, growthPeriod, summary.currentBalance]);


  // Retrieve the first Net Worth Goal (if any)
  const netWorthGoal = useMemo(() => {
    return goals.find(g => g.type === 'net_worth');
  }, [goals]);

  // Chart Data preparation with Period Filter
  const trendData = useMemo(() => {
    const sorted = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const now = new Date();
    let startDate = new Date(0); // Epoch
    if (period === '3M') startDate = new Date(now.setMonth(now.getMonth() - 3));
    else if (period === '6M') startDate = new Date(now.setMonth(now.getMonth() - 6));
    else if (period === '1Y') startDate = new Date(now.setFullYear(now.getFullYear() - 1));

    const allGrouped: Record<string, any> = {};
    
    let cumulativeInvested = 0;
    let cumulativeSavings = 0;

    sorted.forEach(t => {
        const d = new Date(t.date);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        
        if (!allGrouped[key]) {
            allGrouped[key] = { 
                name: key, 
                dateObj: d,
                invested: 0,
                savings: 0,
                wealth: 0 
            };
        }
        
        if (t.type === 'investment') cumulativeInvested += t.amount;
        if (t.type === 'savings') cumulativeSavings += t.amount;
        
        allGrouped[key].invested = cumulativeInvested;
        allGrouped[key].savings = cumulativeSavings;
        allGrouped[key].wealth = cumulativeInvested + cumulativeSavings;
    });

    return Object.values(allGrouped)
        .filter((item: any) => item.dateObj >= startDate)
        .sort((a: any, b: any) => a.dateObj.getTime() - b.dateObj.getTime());

  }, [transactions, period]);

  const allocationData = useMemo(() => {
     return [
       { name: 'Spese', value: summary.totalExpenses, color: '#ef4444' },
       { name: 'Investimenti', value: summary.totalInvested, color: '#3b82f6' },
       { name: 'Risparmio Allocato', value: summary.totalSavings, color: '#8b5cf6' },
     ].filter(d => d.value > 0);
  }, [summary]);

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Panoramica Finanziaria</h1>
          <p className="text-slate-400">Bentornato, ecco il tuo stato patrimoniale.</p>
        </div>
        <button 
          onClick={onAddClick}
          className="bg-primary hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-blue-500/20"
        >
          + Nuova Transazione
        </button>
      </div>

      {/* Net Worth Goal Highlight (If Exists) */}
      {netWorthGoal && (
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 rounded-2xl border border-slate-700 shadow-lg relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10">
                <Flag size={100} className="text-white"/>
             </div>
             
             <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="bg-emerald-500/20 text-emerald-400 text-xs font-bold px-2 py-1 rounded uppercase tracking-wide">Obiettivo Patrimoniale</span>
                            <span className="text-slate-400 text-xs">Scadenza: {new Date(netWorthGoal.deadline).toLocaleDateString()}</span>
                        </div>
                        <h2 className="text-xl font-bold text-white">{netWorthGoal.name}</h2>
                    </div>
                    <div className="text-right">
                        <span className="text-slate-400 text-sm">Target</span>
                        <p className="text-2xl font-bold text-white">€ {netWorthGoal.targetAmount.toLocaleString('it-IT')}</p>
                    </div>
                </div>

                {(() => {
                    const progress = Math.min(Math.round((summary.currentBalance / netWorthGoal.targetAmount) * 100), 100);
                    const missing = Math.max(0, netWorthGoal.targetAmount - summary.currentBalance);
                    
                    return (
                        <div>
                             <div className="flex justify-between text-sm mb-2">
                                <span className="text-slate-300">Patrimonio Attuale: <strong>€ {summary.currentBalance.toLocaleString('it-IT')}</strong></span>
                                <span className={missing > 0 ? "text-red-400 font-bold" : "text-emerald-400 font-bold"}>
                                    {missing > 0 ? `Mancano € ${missing.toLocaleString('it-IT')}` : "Obiettivo Raggiunto!"}
                                </span>
                            </div>
                            <div className="w-full bg-slate-700 rounded-full h-4 shadow-inner overflow-hidden">
                                <div 
                                    className="h-full rounded-full transition-all duration-1000 bg-gradient-to-r from-blue-500 to-emerald-500" 
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                            <div className="flex justify-between mt-1 text-xs text-slate-500">
                                <span>0%</span>
                                <span>{progress}% Completato</span>
                                <span>100%</span>
                            </div>
                        </div>
                    );
                })()}
             </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        
        {/* 1. Entrate Totali */}
        <StatsCard 
            title="Entrate Totali" 
            value={`€ ${summary.totalIncome.toLocaleString('it-IT', { minimumFractionDigits: 2 })}`} 
            icon={<TrendingUp className="text-emerald-400" size={24} />}
            colorClass="text-emerald-400"
        />

        {/* 2. Patrimonio Accumulato */}
        <StatsCard 
            title="Patrimonio Accumulato" 
            value={`€ ${summary.currentBalance.toLocaleString('it-IT', { minimumFractionDigits: 2 })}`} 
            icon={<Wallet className="text-white" size={24} />}
            colorClass="text-white"
        />

        {/* 3. Tasso Accrescimento Patrimonio (Growth over time) */}
        <StatsCard 
            title="Tasso Accrescimento Patrimonio" 
            value={`${wealthGrowthPercentage > 0 ? '+' : ''}${wealthGrowthPercentage.toFixed(1)}%`} 
            icon={<Percent className={wealthGrowthPercentage >= 0 ? "text-emerald-400" : "text-red-400"} size={24} />}
            colorClass={wealthGrowthPercentage >= 0 ? "text-emerald-400" : "text-red-400"}
            trend={wealthGrowthPercentage >= 0 ? "Incremento" : "Decremento"}
            trendUp={wealthGrowthPercentage >= 0}
            headerAction={
                <select 
                    value={growthPeriod} 
                    onChange={(e) => setGrowthPeriod(e.target.value as GrowthPeriod)}
                    className="bg-slate-800 border border-slate-600 text-xs text-slate-300 rounded px-2 py-1 focus:outline-none focus:border-primary"
                >
                    <option value="1M">1 Mese</option>
                    <option value="3M">3 Mesi</option>
                    <option value="6M">6 Mesi</option>
                    <option value="1Y">1 Anno</option>
                    <option value="ALL">ALL</option>
                </select>
            }
        />

        {/* 4. Uscite Totali */}
        <StatsCard 
            title="Uscite Totali" 
            value={`€ ${summary.totalExpenses.toLocaleString('it-IT', { minimumFractionDigits: 2 })}`} 
            icon={<TrendingDown className="text-red-400" size={24} />}
            colorClass="text-red-400"
        />

        {/* 5. % Risparmiata e Investita */}
        <StatsCard 
            title="% Risparmiata e Investita" 
            value={`${summary.wealthGrowthRate.toFixed(1)}%`} 
            icon={<PiggyBank className="text-violet-400" size={24} />}
            colorClass="text-violet-400"
            trend="Rispetto alle Entrate"
            trendUp={true}
        />
      </div>

      {/* Main Trend Chart */}
      <div className="bg-surface p-6 rounded-2xl border border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
             <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Activity size={20} className="text-primary"/> 
                Crescita Patrimonio (Accumulo)
             </h3>
             <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-700">
                {PERIODS.map(p => (
                    <button
                        key={p}
                        onClick={() => setPeriod(p)}
                        className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                            period === p ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                        }`}
                    >
                        {p}
                    </button>
                ))}
             </div>
        </div>
        
        <div className="h-72 w-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorWealth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis yAxisId="left" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `€${val/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                  itemStyle={{ color: '#f8fafc' }}
                  formatter={(value: number, name: string) => [
                    `€ ${value.toLocaleString('it-IT')}`, 
                    name === 'wealth' ? 'Patrimonio Totale' : name
                  ]}
                  labelFormatter={(label) => `Periodo: ${label}`}
                />
                <Legend />
                <Area 
                    yAxisId="left" 
                    type="monotone" 
                    dataKey="wealth" 
                    name="Patrimonio (Inv. + Risp.)" 
                    stroke="#8b5cf6" 
                    fillOpacity={1} 
                    fill="url(#colorWealth)" 
                    strokeWidth={3} 
                />
              </AreaChart>
            </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Goals Widget */}
        <div className="bg-surface p-6 rounded-2xl border border-slate-700 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-6">
                 <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Target size={20} className="text-secondary"/> 
                    Altri Obiettivi
                 </h3>
                 <button onClick={onViewGoals} className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1">
                    Vedi tutti <ArrowRight size={14} />
                 </button>
            </div>
            
            <div className="flex-1 space-y-4">
                {goals.filter(g => g.type !== 'net_worth').length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                        <p>Nessun obiettivo di risparmio specifico.</p>
                        <button onClick={onViewGoals} className="text-sm text-primary mt-2">Crea il primo</button>
                    </div>
                ) : (
                    goals.filter(g => g.type !== 'net_worth').slice(0, 3).map(goal => {
                        const progress = Math.min(Math.round((goal.currentAmount / goal.targetAmount) * 100), 100);
                        return (
                            <div key={goal.id} className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="font-medium text-white">{goal.name}</span>
                                    <span className="text-slate-400">{progress}%</span>
                                </div>
                                <div className="w-full bg-slate-800 rounded-full h-2 mb-2">
                                    <div 
                                        className="h-full rounded-full transition-all" 
                                        style={{ width: `${progress}%`, backgroundColor: goal.color }}
                                    />
                                </div>
                                <div className="flex justify-between text-xs text-slate-500">
                                    <span>€ {goal.currentAmount}</span>
                                    <span>Target: € {goal.targetAmount}</span>
                                </div>
                            </div>
                        )
                    })
                )}
            </div>
        </div>

        {/* Allocation Chart */}
        <div className="bg-surface p-6 rounded-2xl border border-slate-700 shadow-sm flex flex-col">
          <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
            <PieIcon size={20} className="text-slate-400"/> 
            Allocazione Entrate
          </h3>
          <div className="flex-1 flex flex-col items-center justify-center gap-6 mt-4">
            <div className="h-48 w-full relative min-h-[200px]">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <PieChart>
                    <Pie
                      data={allocationData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {allocationData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span className="text-xs text-slate-400 text-center font-medium">Breakdown<br/>Finanziario</span>
                </div>
            </div>
            
            <div className="w-full grid grid-cols-2 gap-3">
                <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700 col-span-2">
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-xs text-slate-400">% Risparmiata e Investita</span>
                        <span className="text-violet-400 font-bold text-sm">{summary.wealthGrowthRate.toFixed(1)}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full bg-violet-400 rounded-full" style={{ width: `${Math.min(summary.wealthGrowthRate, 100)}%` }}></div>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;