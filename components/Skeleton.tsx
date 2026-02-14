import React from 'react';

interface SkeletonProps {
  className?: string;
  count?: number;
  variant?: 'text' | 'rectangular' | 'circular';
}

const Skeleton: React.FC<SkeletonProps> = ({ 
  className = '', 
  count = 1, 
  variant = 'rectangular' 
}) => {
  const baseClasses = "animate-pulse bg-slate-800/50";
  
  const variantClasses = {
    text: "h-4 rounded-md",
    rectangular: "rounded-2xl",
    circular: "rounded-full"
  };
  
  const skeletons = Array.from({ length: count }).map((_, index) => (
    <div 
      key={index} 
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
    />
  ));
  
  return <>{skeletons}</>;
};

export default Skeleton;