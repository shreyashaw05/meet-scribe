import React from 'react';

interface SkeletonProps {
  type?: 'card' | 'line' | 'transcript';
  count?: number;
}

export const SkeletonLoader: React.FC<SkeletonProps> = ({
  type = 'line',
  count = 1,
}) => {
  const renderLines = () => {
    return Array.from({ length: count }).map((_, i) => (
      <div key={i} className="space-y-2 mb-4 animate-pulse">
        <div className="h-4 bg-zinc-800 rounded-md w-3/4"></div>
        <div className="h-3.5 bg-zinc-800/60 rounded-md w-full"></div>
        <div className="h-3.5 bg-zinc-800/40 rounded-md w-5/6"></div>
      </div>
    ));
  };

  const renderCard = () => {
    return (
      <div className="p-5 glass-card border border-white/5 rounded-xl space-y-4 animate-pulse">
        <div className="h-4.5 bg-zinc-800 rounded-md w-1/3"></div>
        <div className="space-y-2">
          <div className="h-3.5 bg-zinc-800/80 rounded-md w-full"></div>
          <div className="h-3.5 bg-zinc-800/60 rounded-md w-full"></div>
          <div className="h-3.5 bg-zinc-800/40 rounded-md w-4/5"></div>
        </div>
      </div>
    );
  };

  const renderTranscript = () => {
    return (
      <div className="space-y-4 p-4 animate-pulse">
        <div className="flex flex-col items-start space-y-1">
          <div className="h-3.5 bg-zinc-800 rounded-md w-16"></div>
          <div className="h-10 bg-zinc-800/70 rounded-2xl rounded-tl-sm w-2/3"></div>
        </div>
        <div className="flex flex-col items-end space-y-1">
          <div className="h-3.5 bg-zinc-800 rounded-md w-16"></div>
          <div className="h-12 bg-zinc-800/50 rounded-2xl rounded-tr-sm w-3/4"></div>
        </div>
      </div>
    );
  };

  switch (type) {
    case 'card':
      return <div className="space-y-4">{Array.from({ length: count }).map((_, i) => <React.Fragment key={i}>{renderCard()}</React.Fragment>)}</div>;
    case 'transcript':
      return renderTranscript();
    case 'line':
    default:
      return <div className="p-1">{renderLines()}</div>;
  }
};
