
import React from 'react';
import { SECTIONS } from '../constants';
import { Section } from '../types';

interface SidebarProps {
  activeSection: Section;
  onNavigate: (section: Section) => void;
  onProjectManager: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeSection, onNavigate, onProjectManager, isOpen, onClose }) => {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50" onClick={onClose} />
      )}

      <div className={`
        fixed left-0 top-0 h-screen w-64 border-r border-slate-900 bg-slate-950 flex flex-col z-[60] 
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} 
        lg:translate-x-0
      `}>
        <div className="p-8 lg:p-10 flex flex-col h-full">
          <div className="flex flex-col gap-2 group cursor-pointer mb-8" onClick={onProjectManager}>
            <div className="w-14 h-14 lg:w-16 lg:h-16 bg-indigo-600 rounded-[1.5rem] lg:rounded-[1.8rem] flex items-center justify-center shadow-[0_10px_40px_-10px_rgba(99,102,241,0.5)] group-hover:scale-110 transition-all duration-500">
              <svg className="w-7 h-7 lg:w-8 lg:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <div className="mt-6">
              <h1 className="text-xl lg:text-2xl font-black text-white leading-none tracking-tighter">STRATEGIX AI</h1>
              <p className="text-[7px] lg:text-[8px] text-indigo-400 font-black uppercase tracking-[0.5em] mt-2">Enterprise Suite</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto no-scrollbar pb-10 pr-2">
            <button
              onClick={onProjectManager}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all duration-300 active:scale-95 ${
                activeSection === 'project_hub'
                  ? 'bg-slate-900 text-white shadow-lg'
                  : 'text-slate-500 hover:bg-slate-900/50 hover:text-slate-300'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="3" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
              Portfolio Hub
            </button>

            <div className="h-px bg-slate-900 mx-4 my-6 opacity-50" />

            {SECTIONS.map((section) => (
              <button
                key={section.id}
                onClick={() => onNavigate(section.id as Section)}
                className={`w-full flex items-center gap-4 px-5 py-4 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all duration-300 active:scale-95 ${
                  activeSection === section.id
                    ? 'bg-indigo-600 text-white shadow-indigo-500/20 shadow-xl'
                    : 'text-slate-500 hover:bg-slate-900/50 hover:text-slate-300'
                }`}
              >
                <section.icon className={`w-4 h-4 transition-colors ${activeSection === section.id ? 'text-white' : 'text-slate-600'}`} />
                {section.label}
              </button>
            ))}
          </nav>

          <div className="pt-6 border-t border-slate-900 mt-auto">
            <div className="p-5 bg-slate-900/50 rounded-2xl border border-slate-900 group transition-all hover:bg-slate-900">
              <p className="text-[7px] font-black uppercase mb-3 tracking-widest text-slate-600">License Status</p>
              <div className="flex items-center gap-3">
                 <div className="w-2 h-2 bg-indigo-500 rounded-full animate-glow"></div>
                 <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Enterprise Pro</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
