
import React, { memo } from 'react';
import { Star, Users, Zap, ArrowRight } from 'lucide-react';
import { Course } from '../types';

interface CourseCardProps {
  course: Course;
  onEnroll: (course: Course) => void;
}

const CourseCardComponent: React.FC<CourseCardProps> = ({ course, onEnroll }) => {
  return (
    <div className="ivs-card hover:border-blue-500/50 group flex flex-col h-full relative overflow-hidden">
      <div className="h-40 bg-gradient-to-br from-slate-800 to-slate-950 flex items-center justify-center text-5xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 smooth-transition"></div>
        <span className="group-hover:scale-110 smooth-transition z-10 text-6xl">{course.icon}</span>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-3">
          <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-400 border border-blue-500/30">
            {course.category}
          </span>
          <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-800/50 px-2 py-0.5 rounded">{course.level}</span>
        </div>

        <h3 className="text-lg font-bold text-white mb-2 leading-tight group-hover:text-gradient smooth-transition">
          {course.title}
        </h3>

        <div className="flex items-center gap-4 text-xs text-slate-400 mb-6">
          <div className="flex items-center gap-1 bg-slate-800/30 px-2 py-1 rounded">
            <Users size={12} className="text-blue-400" />
            {course.students.toLocaleString()}
          </div>
          <div className="flex items-center gap-1 bg-orange-500/10 px-2 py-1 rounded text-orange-400">
            <Star size={12} fill="currentColor" />
            {course.rating}
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-800">
          <span className={`font-bold font-mono ${course.price === 'FREE' ? 'text-green-400' : 'text-emerald-400'}`}>{course.price}</span>
          <button
            onClick={() => onEnroll(course)}
            className="ivs-button flex items-center gap-2 text-xs font-black uppercase tracking-tighter px-4 py-2 active:scale-95"
          >
            Đăng Ký <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

const CourseCard = memo(CourseCardComponent);
export default CourseCard;
