
import React, { useState, useRef, useEffect, memo } from 'react';
import { CheckCircle2, Circle, Trash2, Sparkles, ExternalLink, ChevronRight, Clock, Layers, Pencil, X, Check } from 'lucide-react';
import { Task } from '../types';
import { getTaskResources } from '../services/geminiService';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, newText: string) => void;
}

const TaskItemComponent: React.FC<TaskItemProps> = ({ task, onToggle, onDelete, onUpdate }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);
  const [data, setData] = useState<{ text: string, links: { title: string, uri: string }[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPulse, setShowPulse] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  // Trigger pulse effect when task transitions to completed
  useEffect(() => {
    if (task.completed) {
      setShowPulse(true);
      const timer = setTimeout(() => setShowPulse(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [task.completed]);

  const handleFetchResources = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (data) {
      setIsExpanded(!isExpanded);
      return;
    }
    setLoading(true);
    setIsExpanded(true);
    try {
      const result = await getTaskResources(task.text);
      setData(result);
    } catch (error) {
      setData({ text: "Could not load resources at this time.", links: [] });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (editText.trim() && editText !== task.text) {
      onUpdate(task.id, editText.trim());
    } else {
      setEditText(task.text);
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditText(task.text);
    setIsEditing(false);
  };

  const getLevelColor = (level?: string) => {
    switch (level) {
      case 'Beginner': return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
      case 'Intermediate': return 'text-sky-400 border-sky-500/30 bg-sky-500/10';
      case 'Advanced': return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
      default: return 'text-slate-500 border-slate-700 bg-slate-800/50';
    }
  };

  return (
    <div className={`group transition-all duration-500 border-b border-slate-800/50 ${task.completed ? 'bg-emerald-500/[0.02]' : 'hover:bg-slate-800/20'}`}>
      <div className="p-4 md:p-5 flex items-start gap-3 md:gap-4">
        <button 
          onClick={() => onToggle(task.id)}
          className="mt-0.5 md:mt-1 focus:outline-none transition-transform active:scale-90 flex-shrink-0 relative"
        >
          {/* Subtle expansion pulse ring */}
          {showPulse && (
            <div className="absolute inset-0 bg-emerald-500/30 rounded-full animate-ping pointer-events-none scale-150" />
          )}
          
          {task.completed ? (
            <div className="completion-pop-animation">
              <CheckCircle2 className="text-emerald-400 w-5 h-5 md:w-6 md:h-6 drop-shadow-[0_0_12px_rgba(16,185,129,0.6)]" />
            </div>
          ) : (
            <Circle className="text-slate-600 w-5 h-5 md:w-6 md:h-6 group-hover:text-orange-400 transition-colors duration-300" />
          )}
        </button>
        
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <form onSubmit={handleSaveEdit} className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') handleCancelEdit();
                }}
                className="w-full bg-slate-950 border border-orange-500/50 rounded-lg px-3 py-1 text-sm md:text-base font-semibold text-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 smooth-transition"
              />
              <div className="flex gap-1">
                <button type="submit" className="p-1 text-emerald-400 hover:bg-emerald-400/10 rounded smooth-transition">
                  <Check size={16} />
                </button>
                <button type="button" onClick={handleCancelEdit} className="p-1 text-rose-400 hover:bg-rose-400/10 rounded smooth-transition">
                  <X size={16} />
                </button>
              </div>
            </form>
          ) : (
            <div className="cursor-pointer group/text relative smooth-transition" onClick={() => setIsExpanded(!isExpanded)}>
              <p className={`text-sm md:text-base font-semibold leading-tight smooth-transition ${task.completed ? 'text-slate-500 opacity-60 translate-x-1 italic' : 'text-slate-100'}`}>
                {task.text}
              </p>

              {/* Animated Strikethrough Line with slight delay */}
              <div
                className={`absolute top-1/2 left-0 h-[1.5px] bg-emerald-500/60 smooth-transition origin-left pointer-events-none -translate-y-1/2 ${task.completed ? 'w-full scale-x-100 delay-150' : 'w-0 scale-x-0'}`}
              />

              <div className="flex flex-wrap items-center gap-1.5 md:gap-2 mt-2 smooth-transition" style={{ opacity: task.completed ? 0.3 : 1 }}>
                <span className={`text-[8px] md:text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded border smooth-transition ${getLevelColor(task.level)}`}>
                  {task.level || 'General'}
                </span>
                {task.duration && (
                  <span className="flex items-center gap-1 text-[8px] md:text-[10px] text-slate-500 font-bold uppercase">
                    <Clock size={10} />
                    {task.duration}
                  </span>
                )}
                <span className="text-[8px] md:text-[10px] font-bold text-slate-600 uppercase tracking-tighter">
                  &bull; {task.category}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-0.5 md:gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-all transform lg:translate-x-2 lg:group-hover:translate-x-0">
          {!isEditing && (
            <button 
              onClick={(e) => { e.stopPropagation(); setIsEditing(true); }}
              className="p-2 text-slate-500 hover:text-orange-400 lg:hover:bg-slate-800 rounded-lg transition-all"
              title="Edit Task"
            >
              <Pencil size={16} />
            </button>
          )}
          <button 
            onClick={handleFetchResources}
            className={`p-2 rounded-lg transition-colors ${loading ? 'animate-pulse text-orange-400' : 'text-slate-500 hover:text-orange-400 lg:hover:bg-slate-800'}`}
            title="Curriculum Details"
          >
            <Sparkles size={16} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
            className="p-2 text-slate-500 hover:text-rose-500 lg:hover:bg-rose-500/10 rounded-lg transition-all"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="mx-4 md:mx-5 mb-5 p-4 md:p-5 bg-slate-950/60 border border-white/5 rounded-2xl text-sm animate-in fade-in slide-in-from-top-1 duration-300 shadow-2xl">
          {loading ? (
            <div className="flex items-center gap-3 text-orange-400 font-mono text-[10px] md:text-xs">
              <div className="w-3 h-3 md:w-4 md:h-4 border-2 border-orange-400 border-t-transparent rounded-full animate-spin"></div>
              ANALYZING MODULE...
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Layers size={14} className="text-orange-400 mt-0.5 flex-shrink-0" />
                <p className="text-slate-300 leading-relaxed font-medium text-xs md:text-sm">{data?.text}</p>
              </div>
              {data?.links && data.links.length > 0 && (
                <div className="space-y-2 pt-4 border-t border-white/5">
                  <p className="text-[8px] md:text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Verified Documentation:</p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {data.links.map((link, idx) => (
                      <a 
                        key={idx} 
                        href={link.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-2.5 bg-slate-900/50 hover:bg-slate-800 border border-white/5 rounded-xl transition-all group/link"
                      >
                        <div className="flex items-center gap-2 overflow-hidden">
                          <ChevronRight size={12} className="text-slate-600 group-hover/link:text-orange-400 transition-colors" />
                          <span className="truncate text-slate-300 font-mono text-[10px] md:text-xs">{link.title}</span>
                        </div>
                        <ExternalLink size={10} className="text-slate-600 group-hover/link:text-white flex-shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const TaskItem = memo(TaskItemComponent);
export default TaskItem;
