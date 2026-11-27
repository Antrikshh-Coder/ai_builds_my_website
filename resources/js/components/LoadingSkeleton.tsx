import React from 'react';

export const LoadingSkeleton: React.FC<{ count?: number; className?: string }> = ({ count = 3, className = 'h-12' }) => {
    return (
        <div className="space-y-4 w-full animate-pulse">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className={`bg-slate-200 dark:bg-slate-800 rounded-xl ${className}`} />
            ))}
        </div>
    );
};
