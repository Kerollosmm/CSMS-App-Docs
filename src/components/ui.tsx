import React from 'react';
import { ChevronRight } from 'lucide-react';

export const H1 = ({ children }: { children: React.ReactNode }) => (
  <h1 className="text-3xl sm:text-4xl font-bold text-zinc-100 mb-6 tracking-tight">{children}</h1>
);

export const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="text-xl sm:text-2xl font-semibold text-zinc-200 mt-12 mb-4 tracking-tight pb-2 border-b border-zinc-800/80">{children}</h2>
);

export const H3 = ({ children }: { children: React.ReactNode }) => (
  <h3 className="text-lg font-medium text-zinc-200 mt-8 mb-3">{children}</h3>
);

export const Card = ({ children, variant = 'default' }: { children: React.ReactNode, variant?: 'default' | 'accent' | 'green' | 'orange' | 'red' }) => {
  const variants = {
    default: 'border-zinc-800/80 bg-zinc-900/20',
    accent: 'border-indigo-500/20 bg-indigo-500/5 border-l-2 border-l-indigo-500',
    green: 'border-emerald-500/20 bg-emerald-500/5 border-l-2 border-l-emerald-500',
    orange: 'border-amber-500/20 bg-amber-500/5 border-l-2 border-l-amber-500',
    red: 'border-rose-500/20 bg-rose-500/5 border-l-2 border-l-rose-500',
  };
  return (
    <div className={`rounded-xl border p-6 my-6 shadow-sm ${variants[variant]}`}>
      {children}
    </div>
  );
};

export const Tag = ({ children, color }: { children: React.ReactNode, color: 'purple' | 'blue' | 'green' | 'orange' | 'red' }) => {
  const colors = {
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    blue: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
    green: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    orange: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    red: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${colors[color]} mx-1 align-middle`}>
      {children}
    </span>
  );
};

export const Trace = ({ children }: { children: React.ReactNode }) => (
  <div className="space-y-4 my-6">{children}</div>
);

export const Step = ({ num, children, file }: { num: number, children: React.ReactNode, file?: string }) => (
  <div className="flex gap-4 items-start group">
    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-medium text-zinc-300 mt-0.5 group-hover:bg-indigo-500/20 group-hover:text-indigo-300 group-hover:border-indigo-500/30 transition-colors">
      {num}
    </div>
    <div className="flex-1 text-sm text-zinc-400 leading-relaxed">
      <div className="text-zinc-300">{children}</div>
      {file && <div className="text-xs text-zinc-500 mt-2 font-mono bg-zinc-900/50 inline-block px-2 py-1 rounded border border-zinc-800/50">{file}</div>}
    </div>
  </div>
);

export const Details = ({ summary, children, open = false }: { summary: React.ReactNode, children: React.ReactNode, open?: boolean }) => (
  <details className="group bg-zinc-900/20 border border-zinc-800/80 rounded-xl my-4 overflow-hidden shadow-sm" open={open}>
    <summary className="flex items-center gap-3 px-6 py-4 cursor-pointer font-medium text-zinc-200 list-none hover:bg-zinc-800/30 transition-colors">
      <ChevronRight className="w-4 h-4 text-zinc-500 transition-transform group-open:rotate-90 group-open:text-indigo-400" />
      {summary}
    </summary>
    <div className="px-6 pb-6 pt-2 border-t border-zinc-800/50 text-zinc-400">
      {children}
    </div>
  </details>
);

export const Table = ({ children }: { children: React.ReactNode }) => (
  <div className="overflow-x-auto my-6 rounded-xl border border-zinc-800/80 bg-zinc-900/20 shadow-sm">
    <table className="w-full text-sm text-left">
      {children}
    </table>
  </div>
);

export const Th = ({ children }: { children: React.ReactNode }) => (
  <th className="px-6 py-3 font-medium text-zinc-200 bg-zinc-900/50 border-b border-zinc-800/80 whitespace-nowrap">
    {children}
  </th>
);

export const Td = ({ children }: { children: React.ReactNode }) => (
  <td className="px-6 py-4 border-b border-zinc-800/50 text-zinc-400 align-top group-hover:bg-zinc-800/20 transition-colors">
    {children}
  </td>
);

export const Tr = ({ children }: { children: React.ReactNode }) => (
  <tr className="group hover:bg-zinc-800/10 transition-colors">
    {children}
  </tr>
);

export const Code = ({ children }: { children: React.ReactNode }) => (
  <code className="font-mono text-[0.85em] bg-zinc-800/50 px-1.5 py-0.5 rounded-md text-zinc-200 border border-zinc-700/50 mx-0.5">
    {children}
  </code>
);

export const Pre = ({ children }: { children: React.ReactNode }) => (
  <pre className="bg-[#0d0d0d] border border-zinc-800/80 rounded-xl p-5 overflow-x-auto my-6 shadow-sm">
    <code className="bg-transparent border-none p-0 text-[0.85rem] leading-relaxed text-zinc-300 font-mono">
      {children}
    </code>
  </pre>
);

export const Flow = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-wrap gap-2 items-center my-3">
    {children}
  </div>
);

export const FlowItem = ({ children }: { children: React.ReactNode }) => (
  <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-md px-3 py-1.5 text-sm font-medium text-zinc-300 shadow-sm">
    {children}
  </div>
);

export const FlowArrow = () => (
  <div className="text-zinc-600 font-bold text-lg">→</div>
);
