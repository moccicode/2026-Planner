
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Todo } from '../types';

interface StatsBoardProps {
  todos: Todo[];
}

const StatsBoard: React.FC<StatsBoardProps> = ({ todos }) => {
  const completedCount = todos.filter(t => t.is_completed).length;
  const pendingCount = todos.length - completedCount;
  
  const data = [
    { name: 'Finished', value: completedCount },
    { name: 'Ongoing', value: pendingCount },
  ];

  const COLORS = ['#fb7185', '#ffe4e6'];

  return (
    <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-rose-50">
      <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
        <i className="fas fa-chart-line text-rose-300"></i> Success Rate
      </h3>
      <div className="h-[180px] w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={75}
              paddingAngle={8}
              dataKey="value"
              stroke="none"
              animationBegin={0}
              animationDuration={1500}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} cornerRadius={10} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 'bold' }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-black text-slate-800 leading-none">
            {todos.length > 0 ? Math.round((completedCount / todos.length) * 100) : 0}%
          </span>
          <span className="text-[8px] font-black text-rose-300 uppercase tracking-widest mt-1">Growth</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-6 mt-8">
        <div className="text-center p-3 bg-rose-50/50 rounded-2xl">
          <p className="text-xl font-black text-rose-500">{completedCount}</p>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Done</p>
        </div>
        <div className="text-center p-3 bg-slate-50 rounded-2xl">
          <p className="text-xl font-black text-slate-400">{pendingCount}</p>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">To Go</p>
        </div>
      </div>
    </div>
  );
};

export default StatsBoard;
