import React, { useState, useEffect } from 'react';
import { LayoutTemplate, Waypoints, ShieldCheck, Database, Activity, FileCode2, Zap, Menu, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { Overview, Architecture } from './components/sections/Overview';
import { Bootstrap, Routing } from './components/sections/BootstrapRouting';
import { Auth, StateManagement } from './components/sections/AuthState';
import { Traces } from './components/sections/Traces';
import { Data, Contracts } from './components/sections/DataContracts';
import { Requests, Errors } from './components/sections/RequestsErrors';
import { Perf, MentalModel } from './components/sections/PerfMentalModel';

const NAV_ITEMS = [
  { id: 'overview', title: 'Overview', icon: LayoutTemplate },
  { id: 'architecture', title: 'Architecture', icon: Waypoints },
  { id: 'bootstrap', title: 'Bootstrap & Routing', icon: FileCode2 },
  { id: 'auth', title: 'Auth & State', icon: ShieldCheck },
  { id: 'traces', title: 'Execution Traces', icon: Activity },
  { id: 'data', title: 'Data Layer', icon: Database },
  { id: 'quality', title: 'Quality & Perf', icon: Zap },
];

export default function App() {
  const [activePage, setActivePage] = useState('overview');
  const [menuOpen, setMenuOpen] = useState(false);

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activePage]);

  const handleNavigate = (id: string) => {
    setActivePage(id);
    setMenuOpen(false);
  };

  const renderPage = () => {
    switch (activePage) {
      case 'overview': return <Overview />;
      case 'architecture': return <Architecture />;
      case 'bootstrap': return <><Bootstrap /><Routing /></>;
      case 'auth': return <><Auth /><StateManagement /></>;
      case 'traces': return <Traces />;
      case 'data': return <><Data /><Contracts /><Requests /></>;
      case 'quality': return <><Errors /><Perf /><MentalModel /></>;
      default: return <Overview />;
    }
  };

  const currentIndex = NAV_ITEMS.findIndex(item => item.id === activePage);
  const prevItem = currentIndex > 0 ? NAV_ITEMS[currentIndex - 1] : null;
  const nextItem = currentIndex < NAV_ITEMS.length - 1 ? NAV_ITEMS[currentIndex + 1] : null;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-300 font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      <Sidebar activeId={activePage} onNavigate={handleNavigate} navItems={NAV_ITEMS} />
      
      {/* Mobile Header */}
      <div className="md:hidden sticky top-0 z-40 flex items-center justify-between p-4 border-b border-zinc-800/80 bg-[#0a0a0a]/90 backdrop-blur-md">
        <div className="font-semibold text-zinc-100 flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-indigo-500 flex items-center justify-center text-white text-xs">⛪</div>
          Church Mgmt
        </div>
        <button 
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50 rounded-lg transition-colors"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 top-[65px] bg-[#0a0a0a] z-30 p-4 border-b border-zinc-800/80 overflow-y-auto">
          <div className="space-y-1">
            {NAV_ITEMS.map(item => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all rounded-xl ${
                    isActive
                      ? 'text-indigo-400 bg-indigo-500/10 font-medium'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.title}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <main className="md:ml-64 p-6 md:p-12 lg:p-16 max-w-4xl mx-auto pb-32">
        <div key={activePage} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {renderPage()}
        </div>

        {/* Next / Prev Navigation */}
        <div className="mt-20 pt-8 border-t border-zinc-800/80 flex flex-col sm:flex-row justify-between gap-4">
          {prevItem ? (
            <button 
              onClick={() => handleNavigate(prevItem.id)} 
              className="group flex flex-col items-start p-5 rounded-2xl border border-zinc-800/80 hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all w-full sm:w-1/2 text-left"
            >
              <span className="text-xs text-zinc-500 mb-2 flex items-center gap-1 group-hover:text-indigo-400 transition-colors">
                <ChevronLeft className="w-4 h-4"/> Previous
              </span>
              <span className="text-zinc-200 font-medium text-lg">{prevItem.title}</span>
            </button>
          ) : <div className="hidden sm:block sm:w-1/2" />}
          
          {nextItem ? (
            <button 
              onClick={() => handleNavigate(nextItem.id)} 
              className="group flex flex-col items-end p-5 rounded-2xl border border-zinc-800/80 hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all w-full sm:w-1/2 text-right"
            >
              <span className="text-xs text-zinc-500 mb-2 flex items-center gap-1 group-hover:text-indigo-400 transition-colors">
                Next <ChevronRight className="w-4 h-4"/>
              </span>
              <span className="text-zinc-200 font-medium text-lg">{nextItem.title}</span>
            </button>
          ) : <div className="hidden sm:block sm:w-1/2" />}
        </div>
      </main>
    </div>
  );
}
