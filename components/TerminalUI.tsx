import React from 'react';

export const TerminalContainer: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-black border-2 border-green-800 rounded shadow-[0_0_20px_rgba(0,255,65,0.2)] p-4 md:p-8 w-full max-w-4xl mx-auto flex flex-col gap-6 relative overflow-hidden ${className}`}>
    <div className="absolute top-0 left-0 w-full h-1 bg-green-900 opacity-50"></div>
    {children}
  </div>
);

export const TerminalHeader: React.FC<{ title: string; subtitle?: string }> = ({ title, subtitle }) => (
  <div className="border-b border-green-800 pb-4 mb-2">
    <h1 className="text-2xl md:text-3xl font-bold tracking-wider text-green-500 uppercase glitch-text">
      {`> ${title}`}
    </h1>
    {subtitle && <p className="text-green-700 text-sm mt-1 font-mono">{subtitle}</p>}
  </div>
);

export const TerminalButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'danger' }> = ({ 
  children, 
  variant = 'primary', 
  className = '',
  ...props 
}) => {
  const baseStyles = "px-6 py-3 font-mono font-bold uppercase transition-all duration-150 border-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black";
  const variants = {
    primary: "border-green-600 text-green-500 hover:bg-green-900 hover:text-white focus:ring-green-500",
    danger: "border-red-600 text-red-500 hover:bg-red-900 hover:text-white focus:ring-red-500"
  };

  return (
    <button className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
      <span className="flex items-center justify-center gap-2">
        {children}
      </span>
    </button>
  );
};

export const AsciiDisplay: React.FC<{ content: string }> = ({ content }) => (
  <pre className="font-mono text-xs md:text-sm leading-tight text-green-400 bg-gray-900 p-4 border border-green-800/50 rounded overflow-x-auto whitespace-pre">
    {content}
  </pre>
);

export const LoadingCursor: React.FC = () => (
  <span className="inline-block w-3 h-5 bg-green-500 ml-1 animate-pulse"></span>
);
