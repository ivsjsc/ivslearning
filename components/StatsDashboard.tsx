
import React, { memo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Task } from '../types';

interface StatsDashboardProps {
  tasks: Task[];
}

const StatsDashboardComponent: React.FC<StatsDashboardProps> = ({ tasks }) => {
  const completed = tasks.filter(t => t.completed).length;
  const pending = tasks.length - completed;

  const data = [
    { name: 'Completed', value: completed, color: '#10b981' },
    { name: 'Pending', value: pending, color: '#334155' },
  ];

  if (tasks.length === 0) return null;

  return (
    <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-xl">
      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Mastery Stats</h3>
      <div className="h-[180px] w-full min-h-[180px]">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={70}
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
              itemStyle={{ color: '#f1f5f9' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 text-center">
        <span className="text-2xl font-black text-white">{Math.round((completed / tasks.length) * 100)}%</span>
        <p className="text-[10px] text-slate-500 uppercase tracking-tighter">Overall Completion</p>
      </div>
    </div>
  );
};

const StatsDashboard = memo(StatsDashboardComponent);
export default StatsDashboard;
