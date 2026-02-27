import React from 'react';

export function Sidebar({ activeId, onNavigate, navItems }: { activeId: string, onNavigate: (id: string) => void, navItems: any[] }) {
  const NavLink = ({ id, icon: Icon, title }: any) => {
    const isActive = activeId === id;
    return (
      <button
        onClick={() => onNavigate(id)}
        className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-all rounded-lg ${
          isActive
            ? 'text-indigo-400 bg-indigo-500/10 font-medium'
            : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
        }`}
      >
        <Icon className="w-4 h-4" />
        {title}
      </button>
    );
  };

  return (
    <div className="fixed left-0 top-0 bottom-0 w-64 bg-[#0a0a0a] border-r border-zinc-800 overflow-y-auto py-6 z-50 hidden md:flex flex-col">
      <div className="px-6 pb-6 mb-2">
        <div className="text-base font-semibold text-zinc-100 flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-indigo-500 flex items-center justify-center text-white text-xs">⛪</div>
          Church Mgmt
        </div>
        <span className="block text-xs text-zinc-500 mt-2 font-mono">v1.0.0 Architecture</span>
      </div>

      <div className="px-3 space-y-1">
        {navItems.map(item => (
          <NavLink key={item.id} id={item.id} icon={item.icon} title={item.title} />
        ))}
      </div>
    </div>
  );
}
