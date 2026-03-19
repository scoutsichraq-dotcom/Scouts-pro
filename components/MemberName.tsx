import React from 'react';

interface MemberNameProps {
  name: string;
  nameForeign?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const MemberName: React.FC<MemberNameProps> = ({ 
  name, 
  nameForeign, 
  size = 'md',
  className = ''
}) => {
  const sizeClasses = {
    sm: {
      name: 'text-sm font-bold',
      foreign: 'text-[9px] font-medium opacity-60'
    },
    md: {
      name: 'text-base font-bold',
      foreign: 'text-[10px] font-medium opacity-60'
    },
    lg: {
      name: 'text-xl font-black',
      foreign: 'text-xs font-bold opacity-60'
    },
    xl: {
      name: 'text-3xl lg:text-5xl font-black',
      foreign: 'text-sm lg:text-base font-bold opacity-60'
    }
  };

  return (
    <div className={`flex flex-col leading-tight ${className}`}>
      <span className={`${sizeClasses[size].name} text-white truncate`}>
        {name}
      </span>
      {nameForeign && (
        <span className={`${sizeClasses[size].foreign} text-zinc-400 uppercase tracking-wider truncate`}>
          {nameForeign}
        </span>
      )}
    </div>
  );
};
