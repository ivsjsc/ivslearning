
import React, { memo } from 'react';
import { Star, Users, Zap, ArrowRight } from 'lucide-react';
import { Course } from '../types';

interface CourseCardProps {
  course: Course;
  onEnroll: (course: Course) => void;
}

const CourseCardComponent: React.FC<CourseCardProps> = ({ course, onEnroll }) => {
  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden hover:border-blue-500/50 smooth-transition group flex flex-col h-full">
      <div className="h-40 bg-gradient-to-br from-slate-800 to-slate-950 flex items-center justify-center text-5xl relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 smooth-transition"></div>
        <span className="group-hover:scale-110 smooth-transition z-10">{course.icon}</span>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-3">
          <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
            {course.category}
          </span>
          <span className="text-[10px] font-bold text-slate-500 uppercase">{course.level}</span>
        </div>

        <h3 className="text-lg font-bold text-white mb-2 leading-tight group-hover:text-blue-400 smooth-transition">
          {course.title}
        </h3>

        <div className="flex items-center gap-4 text-xs text-slate-400 mb-6">
          <div className="flex items-center gap-1">
            <Users size={12} className="text-slate-500" />
            {course.students.toLocaleString()}
          </div>
          <div className="flex items-center gap-1 text-orange-400">
            <Star size={12} fill="currentColor" />
            {course.rating}
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-800">
          <span className="text-emerald-400 font-bold font-mono">{course.price}</span>
          <button
            onClick={() => onEnroll(course)}
            className="flex items-center gap-2 text-xs font-black uppercase tracking-tighter bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg smooth-transition active:scale-95"
          >
            Enroll <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

const CourseCard = memo(CourseCardComponent);
export default CourseCard;
