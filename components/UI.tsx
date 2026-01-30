import React from 'react';
import { Loader2 } from 'lucide-react';

export const Card: React.FC<{ children: React.ReactNode; className?: string; title?: string; action?: React.ReactNode }> = ({ children, className = "", title, action }) => (
  <div className={`bg-white rounded-xl border border-slate-200/60 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_-4px_rgba(0,0,0,0.04)] transition-all duration-300 ${className}`}>
    {title && (
      <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center">
        <h3 className="font-semibold text-slate-800 text-base tracking-tight">{title}</h3>
        {action && <div>{action}</div>}
      </div>
    )}
    <div className="p-6">{children}</div>
  </div>
);

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'danger', isLoading?: boolean }> = 
  ({ children, variant = 'primary', className = "", isLoading, ...props }) => {
  const base = "inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm active:scale-[0.98]";
  const variants = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500 border border-transparent shadow-indigo-200",
    secondary: "bg-slate-800 text-white hover:bg-slate-900 focus:ring-slate-500 border border-transparent",
    outline: "bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 focus:ring-indigo-500",
    danger: "bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 focus:ring-rose-500",
  };

  return (
    <button className={`${base} ${variants[variant]} ${className}`} disabled={isLoading || props.disabled} {...props}>
      {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
      {children}
    </button>
  );
};

export const Badge: React.FC<{ children: React.ReactNode; variant?: 'success' | 'warning' | 'error' | 'neutral' | 'info' }> = ({ children, variant = 'neutral' }) => {
  const colors = {
    success: "bg-emerald-50 text-emerald-700 border-emerald-200/50 ring-emerald-500/10",
    warning: "bg-amber-50 text-amber-700 border-amber-200/50 ring-amber-500/10",
    error: "bg-rose-50 text-rose-700 border-rose-200/50 ring-rose-500/10",
    neutral: "bg-slate-100 text-slate-600 border-slate-200 ring-slate-500/10",
    info: "bg-indigo-50 text-indigo-700 border-indigo-200/50 ring-indigo-500/10",
  };
  return <span className={`px-2.5 py-1 rounded-md text-xs font-medium border ring-1 ring-inset ${colors[variant]}`}>{children}</span>;
};

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label?: string }> = ({ label, className = "", ...props }) => (
  <div className="mb-4">
    {label && <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>}
    <input 
      className={`w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all hover:border-slate-400 ${className}`}
      {...props} 
    />
  </div>
);

export const FileUpload: React.FC<{ onFileSelect: (file: File) => void; accept?: string; label?: string }> = ({ onFileSelect, accept, label = "Upload Document" }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) onFileSelect(e.target.files[0]);
  };

  return (
    <div className="group relative border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:border-indigo-500 hover:bg-indigo-50/30 transition-all cursor-pointer bg-slate-50/50">
      <input type="file" accept={accept} onChange={handleChange} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10" />
      <div className="flex flex-col items-center text-slate-500 group-hover:text-indigo-600 transition-colors">
        <div className="p-4 bg-white rounded-full shadow-sm mb-4 group-hover:shadow-md transition-all border border-slate-100">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>
        <p className="font-semibold text-slate-900">{label}</p>
        <p className="text-xs mt-1 text-slate-400">Supported formats: JPG, PNG, PDF</p>
      </div>
    </div>
  );
};