import React, { type HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export const Card: React.FC<HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        'rounded-lg border border-zinc-800 bg-zinc-950 p-6 text-zinc-100 shadow-xs',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
