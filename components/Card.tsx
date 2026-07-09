import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'solid' | 'glass';
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'glass',
  className = '',
  ...props
}) => {
  const baseStyle = 'rounded-xl overflow-hidden shadow-xl transition-all duration-300';
  const styles = {
    glass: 'glass-card border border-white/5',
    solid: 'bg-zinc-900 border border-zinc-800',
  };

  return (
    <div
      className={`${baseStyle} ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
