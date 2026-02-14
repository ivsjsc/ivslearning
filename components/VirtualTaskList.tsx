import React from 'react';
import { List } from 'react-window';
import { Task } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import TaskItem from './TaskItem';

interface VirtualTaskListProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, newText: string) => void;
}

const VirtualTaskList: React.FC<VirtualTaskListProps> = ({ tasks, onToggle, onDelete, onUpdate }) => {
  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => (
    <div style={style}>
      <TaskItem 
        task={tasks[index]} 
        onToggle={onToggle} 
        onDelete={onDelete} 
        onUpdate={onUpdate} 
      />
    </div>
  );

  return (
    <div className="divide-y divide-white/5">
      {tasks.length === 0 ? (
        <div className="p-24 text-center text-slate-700">
          <div className="text-5xl mb-6">📋</div>
          <p className="text-sm font-bold uppercase tracking-[0.3em]">No active protocols.</p>
        </div>
      ) : (
        <List
          height={Math.min(tasks.length * 120, 600)} // Max height of 600px or dynamic based on tasks
          rowCount={tasks.length}
          rowHeight={120} // Approximate height of each task item
          overscanCount={5} // Number of items to render outside visible area
          rowRenderer={({ key, index, style }) => <Row key={key} index={index} style={style} />}
        />
      )}
    </div>
  );
};

export default VirtualTaskList;