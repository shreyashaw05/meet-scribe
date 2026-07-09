import React from 'react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center rounded-xl bg-zinc-950/20 border border-white/5 border-dashed">
      {icon && (
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-zinc-900 border border-white/5 text-zinc-500 mb-4 animate-pulse">
          {icon}
        </div>
      )}
      <h3 className="text-zinc-200 font-medium text-base mb-1">{title}</h3>
      <p className="text-zinc-500 text-sm max-w-xs mb-5 leading-relaxed">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
};
