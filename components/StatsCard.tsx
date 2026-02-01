import React from 'react';

interface StatsCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean; // true for good, false for bad (color wise)
  colorClass?: string;
  headerAction?: React.ReactNode;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon, trend, trendUp, colorClass = "text-white", headerAction }) => {
  return (
    <div className="bg-surface p-6 rounded-2xl border border-slate-700 shadow-sm flex flex-col justify-between relative">
      <div className="flex justify-between items-start mb-2">
         <p className="text-slate-400 text-sm font-medium">{title}</p>
         {headerAction && <div className="ml-2">{headerAction}</div>}
      </div>
      
      <div className="flex items-end justify-between">
        <div>
            <h3 className={`text-2xl font-bold ${colorClass}`}>{value}</h3>
            {trend && (
            <p className={`text-xs mt-2 flex items-center ${trendUp ? 'text-secondary' : 'text-danger'}`}>
                <span>{trend}</span>
            </p>
            )}
        </div>
        <div className="p-3 bg-slate-700/50 rounded-lg text-slate-300 mb-1">
            {icon}
        </div>
      </div>
    </div>
  );
};

export default StatsCard;