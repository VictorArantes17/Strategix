
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Section, BacklogItem, FullProductData, ProjectMetadata, TaskStatus, TeamMember, User } from './types';
import Sidebar from './components/Sidebar';
import BacklogTable from './components/BacklogTable';
import { generateProductCore, getAdvisorAdvice } from './geminiService';
import { PM_PROTOCOLS, SECTIONS, ADVISOR_METADATA } from './constants';

const DB_INDEX_KEY = 'strategix_vault_index_v3';
const PROJECT_PREFIX = 'strategix_proj_v3_';
const AUTH_KEY = 'strategix_users_v3';

const App: React.FC = () => {
  // --- AUTH STATE ---
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [authForm, setAuthForm] = useState({ username: '', email: '', password: '' });

  // --- APP STATE ---
  const [activeSection, setActiveSection] = useState<Section>('project_hub');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [projectList, setProjectList] = useState<ProjectMetadata[]>([]);
  const [nexusData, setNexusData] = useState<FullProductData | null>(null);
  const [userAnswers, setAnswers] = useState<Record<string, string>>({});
  const [showAdvisor, setShowAdvisor] = useState(true); 
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [advisorChat, setAdvisorChat] = useState<{ role: 'user' | 'ai', text: string }[]>([]);
  const [advisorInput, setAdvisorInput] = useState('');
  const [stakeholderRole, setStakeholderRole] = useState<'CEO' | 'ENG' | 'MKT' | 'OPS'>('CEO');
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('strategix_session');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));
    
    const savedIndex = localStorage.getItem(DB_INDEX_KEY);
    if (savedIndex) setProjectList(JSON.parse(savedIndex));
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [advisorChat]);

  // --- AUTH HANDLERS ---
  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    const users: User[] = JSON.parse(localStorage.getItem(AUTH_KEY) || '[]');

    if (authMode === 'signup') {
      if (users.find(u => u.username === authForm.username)) return alert("Username taken.");
      const newUser: User = { ...authForm, joinedAt: new Date().toISOString() };
      users.push(newUser);
      localStorage.setItem(AUTH_KEY, JSON.stringify(users));
      alert("Registration successful. Proceed to login.");
      setAuthMode('login');
    } else if (authMode === 'login') {
      const user = users.find(u => u.username === authForm.username && u.password === authForm.password);
      if (user) {
        setCurrentUser(user);
        localStorage.setItem('strategix_session', JSON.stringify(user));
      } else alert("Invalid credentials.");
    } else if (authMode === 'forgot') {
      alert("Recovery link simulated to " + authForm.email);
      setAuthMode('login');
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('strategix_session');
  };

  // --- VAULT HANDLERS ---
  const saveToVault = (data: FullProductData) => {
    localStorage.setItem(`${PROJECT_PREFIX}${data.id}`, JSON.stringify(data));
    const backlog = data.backlog || [];
    const doneCount = backlog.filter(t => t.status === 'Done').length;
    const progress = Math.round((doneCount / (backlog.length || 1)) * 100);

    setProjectList(prev => {
      const existing = prev.find(p => p.id === data.id);
      const updated = existing 
        ? prev.map(p => p.id === data.id ? { ...p, updatedAt: new Date().toISOString(), progress, name: data.projectName } : p)
        : [...prev, { id: data.id, name: data.projectName, updatedAt: new Date().toISOString(), status: data.stage, progress }];
      localStorage.setItem(DB_INDEX_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const exportProject = () => {
    if (!nexusData) return;
    const blob = new Blob([JSON.stringify(nexusData)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${nexusData.projectName.replace(/\s+/g, '_')}_Dossier.strategix`;
    a.click();
  };

  const importProject = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (re) => {
      try {
        const data = JSON.parse(re.target?.result as string) as FullProductData;
        saveToVault(data);
        setNexusData(data);
        setAnswers(data.discoveryAnswers || {});
        setActiveSection('dashboard');
      } catch { alert("Failed to import dossier."); }
    };
    reader.readAsText(file);
  };

  // --- CORE PROJECT LOGIC ---
  const createNewProject = () => {
    if (!newProjectName.trim()) return;
    const id = `p_${Date.now()}`;
    const empty: FullProductData = {
      id, projectName: newProjectName, stage: 'Ideation', healthScore: 0, lastUpdated: new Date().toISOString(),
      team: [
        { id: 'tm1', name: currentUser?.username || 'Lead Agent', role: 'Strategic Architect', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lead' },
        { id: 'tm2', name: 'Gemini', role: 'Senior AI Consultant', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Gemini' }
      ], concept: { vision: '', elevatorPitch: '', targetMarketSize: '' },
      discoveryAnswers: {},
      northStarMetric: { name: '', definition: '', target: '' }, roadmap: [], backlog: [], communicationPack: {} as any
    };
    setNexusData(empty);
    setAnswers({});
    saveToVault(empty);
    setActiveSection('ideation');
    setIsNewProjectModalOpen(false);
    setNewProjectName('');
  };

  const deleteProject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure? This dossier will be purged.")) return;
    localStorage.removeItem(`${PROJECT_PREFIX}${id}`);
    const newList = projectList.filter(p => p.id !== id);
    setProjectList(newList);
    localStorage.setItem(DB_INDEX_KEY, JSON.stringify(newList));
    if (nexusData?.id === id) {
      setNexusData(null);
      setAnswers({});
      setActiveSection('project_hub');
    }
  };

  const loadProject = (id: string) => {
    const raw = localStorage.getItem(`${PROJECT_PREFIX}${id}`);
    if (raw) {
      const data = JSON.parse(raw);
      setNexusData(data);
      setAnswers(data.discoveryAnswers || {});
      setActiveSection('dashboard');
      setIsSidebarOpen(false);
    }
  };

  const triggerSynthesis = async () => {
    if (!nexusData) return;
    setLoading(true);
    setLoadingStep("Aggregating Intelligence...");
    
    const context = Object.entries(userAnswers)
      .filter(([_, v]) => (v as string).trim().length > 0)
      .map(([k, v]) => `${k.toUpperCase()}: ${v}`)
      .join('\n');

    try {
      setLoadingStep("Forging Requirements Forge...");
      const result = await generateProductCore(context);
      
      if (result) {
        const merged: FullProductData = {
          ...nexusData,
          ...result,
          discoveryAnswers: userAnswers,
          id: nexusData.id,
          lastUpdated: new Date().toISOString(),
          backlog: (result.backlog || []).map((t: any, idx: number) => ({ 
            ...t, 
            id: t.id || `task_${idx}_${Date.now()}`,
            status: 'Todo', 
            loggedHours: 0, 
            priority: t.priority || 'Medium', 
            type: t.type || 'Feature',
            assigneeId: nexusData.team[idx % nexusData.team.length].id
          }))
        };
        setNexusData(merged);
        saveToVault(merged);
        setActiveSection('dashboard');
      }
    } catch (e) { alert("AI Synthesis Protocol Failed."); }
    finally { setLoading(false); }
  };

  const updateTaskStatus = (taskId: string, newStatus: TaskStatus) => {
    if (!nexusData) return;
    const newBacklog = nexusData.backlog.map(t => t.id === taskId ? { ...t, status: newStatus } : t);
    const updated = { ...nexusData, backlog: newBacklog };
    setNexusData(updated);
    saveToVault(updated);
  };

  const handleAdvisorChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!advisorInput.trim()) return;
    const text = advisorInput;
    setAdvisorInput('');
    setAdvisorChat(prev => [...prev, { role: 'user', text }]);
    
    const persona = ADVISOR_METADATA[activeSection]?.persona || "Master Strategist";
    try {
      const advice = await getAdvisorAdvice(text, `Context: ${JSON.stringify(userAnswers)}`, persona);
      setAdvisorChat(prev => [...prev, { role: 'ai', text: advice || "Synthesis complete." }]);
    } catch {
      setAdvisorChat(prev => [...prev, { role: 'ai', text: "Connection error." }]);
    }
  };

  const handleInputChange = (id: string, value: string) => {
    setAnswers(prev => ({ ...prev, [id]: value }));
  };

  const currentProtocol = useMemo(() => PM_PROTOCOLS.find(p => p.id === activeSection), [activeSection]);

  // --- AUTH UI ---
  if (!currentUser) {
    return (
      <div className="fixed inset-0 bg-slate-950 flex items-center justify-center p-6 z-[1000]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.1),transparent)] pointer-events-none"></div>
        <div className="max-w-md w-full glass-card p-12 rounded-[4rem] border border-white/10 shadow-2xl relative animate-in fade-in zoom-in-95 duration-700">
           <div className="text-center mb-10">
              <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-indigo-600/30">
                 <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <h1 className="text-3xl font-black text-white uppercase tracking-tighter">Strategix AI</h1>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mt-2">Initialize Security Interface</p>
           </div>
           
           <form onSubmit={handleAuth} className="space-y-4">
              {authMode !== 'forgot' && (
                <div className="space-y-1">
                   <label className="text-[9px] font-black uppercase text-slate-600 ml-4 tracking-widest">Username</label>
                   <input required value={authForm.username} onChange={e => setAuthForm({...authForm, username: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 px-6 text-sm text-white focus:ring-2 ring-indigo-500/30 outline-none" placeholder="nexus_agent" />
                </div>
              )}
              {(authMode === 'signup' || authMode === 'forgot') && (
                <div className="space-y-1">
                   <label className="text-[9px] font-black uppercase text-slate-600 ml-4 tracking-widest">Email Address</label>
                   <input required type="email" value={authForm.email} onChange={e => setAuthForm({...authForm, email: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 px-6 text-sm text-white focus:ring-2 ring-indigo-500/30 outline-none" placeholder="agent@nexus.ai" />
                </div>
              )}
              {authMode !== 'forgot' && (
                <div className="space-y-1">
                   <label className="text-[9px] font-black uppercase text-slate-600 ml-4 tracking-widest">Secret Key</label>
                   <input required type="password" value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 px-6 text-sm text-white focus:ring-2 ring-indigo-500/30 outline-none" placeholder="••••••••" />
                </div>
              )}
              <button type="submit" className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-indigo-600/20 active:scale-95 transition-all mt-4 hover:bg-indigo-500">
                {authMode === 'login' ? 'Authenticate' : authMode === 'signup' ? 'Create Account' : 'Request Access'}
              </button>
           </form>

           <div className="mt-8 flex justify-between px-2 text-[9px] font-black uppercase tracking-widest text-slate-600">
              <button onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')} className="hover:text-indigo-400">
                {authMode === 'login' ? 'New Agent?' : 'Registered Agent?'}
              </button>
              {authMode === 'login' && <button onClick={() => setAuthMode('forgot')} className="hover:text-red-400">Lost Key?</button>}
           </div>
        </div>
      </div>
    );
  }

  // --- MAIN APP UI ---
  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden relative">
      <Sidebar 
        activeSection={activeSection} 
        onNavigate={(s) => { setActiveSection(s); setIsSidebarOpen(false); }} 
        onProjectManager={() => { setActiveSection('project_hub'); setIsSidebarOpen(false); }}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <input type="file" ref={fileInputRef} className="hidden" accept=".strategix" onChange={importProject} />

      {loading && (
        <div className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-2xl flex items-center justify-center p-6">
          <div className="max-w-md w-full p-10 text-center space-y-8 glass-card rounded-[3rem]">
            <div className="w-20 h-20 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs font-black uppercase tracking-[0.4em] text-indigo-400 animate-pulse">{loadingStep}</p>
          </div>
        </div>
      )}

      {isNewProjectModalOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6">
          <div className="max-w-md w-full p-10 glass-card rounded-[3rem] border border-indigo-500/30 animate-in zoom-in-95 duration-300">
            <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-6">New Strategic Venture</h2>
            <div className="space-y-6">
              <input autoFocus value={newProjectName} onChange={e => setNewProjectName(e.target.value)} placeholder="e.g., Project Chronos" className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 px-6 text-sm outline-none focus:ring-2 ring-indigo-500/30 text-white" onKeyDown={e => e.key === 'Enter' && createNewProject()} />
              <div className="flex gap-4">
                <button onClick={() => setIsNewProjectModalOpen(false)} className="flex-1 py-4 bg-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400">Cancel</button>
                <button onClick={createNewProject} className="flex-1 py-4 bg-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white shadow-xl shadow-indigo-500/20">Create Dossier</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className={`flex-1 transition-all duration-500 lg:ml-64 ${showAdvisor ? 'lg:mr-96' : 'mr-0'} pt-20 lg:pt-12 p-6 lg:p-12 overflow-y-auto no-scrollbar`}>
        
        {/* Project Hub */}
        {activeSection === 'project_hub' && (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="flex flex-col lg:flex-row lg:justify-between lg:items-end gap-6">
              <div>
                <h1 className="text-4xl lg:text-6xl font-black tracking-tighter uppercase text-white leading-none">Portfolio Hub</h1>
                <p className="text-slate-400 font-medium mt-4 italic">"{currentUser.username}, welcome back to the nexus."</p>
              </div>
              <div className="flex gap-4">
                <button onClick={() => fileInputRef.current?.click()} className="px-6 py-5 bg-slate-900 border border-slate-800 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all">Import .strategix</button>
                <button onClick={() => setIsNewProjectModalOpen(true)} className="px-10 py-5 bg-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-500/20 active:scale-95 transition-all">New Venture</button>
              </div>
            </header>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              {projectList.map(p => (
                <div key={p.id} onClick={() => loadProject(p.id)} className="glass-card p-10 rounded-[3rem] cursor-pointer hover:gradient-border group transition-all relative overflow-hidden active:scale-[0.98]">
                  <button onClick={(e) => deleteProject(p.id, e)} className="absolute top-6 right-6 text-slate-600 hover:text-red-500 transition-colors z-20">×</button>
                  <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center font-black text-xl text-indigo-500 group-hover:bg-indigo-600 group-hover:text-white transition-all mb-8">
                    {p.name.charAt(0).toUpperCase()}
                  </div>
                  <h3 className="text-2xl font-black text-white group-hover:text-indigo-400 transition-colors line-clamp-2">{p.name}</h3>
                  <p className="text-[10px] font-black uppercase text-slate-500 mt-4 tracking-widest">{p.status}</p>
                  <div className="mt-8 space-y-2">
                    <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase">
                      <span>Sync Status</span>
                      <span>{p.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-indigo-500 h-full shadow-[0_0_10px_#6366f1]" style={{ width: `${p.progress}%` }}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Improved Production Board */}
        {activeSection === 'board' && nexusData && (
          <div className="space-y-12 animate-in fade-in duration-500 pb-20">
            <header className="flex justify-between items-end">
               <div>
                  <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Production Board</h1>
                  <p className="text-slate-400 font-medium mt-2">Active Orchestration & Personnel Allocation</p>
               </div>
               <div className="flex items-center gap-4">
                  <div className="flex -space-x-3 pr-4">
                    {nexusData.team.map(m => (
                      <img key={m.id} src={m.avatar} title={`${m.name} - ${m.role}`} className="w-10 h-10 rounded-full border-4 border-slate-950 shadow-xl" />
                    ))}
                  </div>
                  <button onClick={exportProject} className="px-6 py-4 bg-slate-900 border border-slate-800 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all">Export .strategix</button>
               </div>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 min-h-[60vh]">
               {(['Todo', 'In Progress', 'Review', 'Done'] as TaskStatus[]).map(status => (
                  <div key={status} className="bg-slate-900/20 p-6 rounded-[2.5rem] flex flex-col gap-6 border border-white/5 backdrop-blur-md">
                     <div className="flex justify-between items-center mb-2 px-2">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">{status}</h4>
                        <span className="bg-slate-800 px-3 py-1 rounded-full text-[9px] font-black text-indigo-400">{nexusData.backlog.filter(t => t.status === status).length}</span>
                     </div>
                     <div className="space-y-4">
                        {nexusData.backlog.filter(t => t.status === status).map(task => {
                          const assignee = nexusData.team.find(m => m.id === task.assigneeId);
                          return (
                           <div key={task.id} className="glass-card p-6 rounded-[2rem] space-y-4 hover:gradient-border transition-all relative group">
                              <div className="flex justify-between items-start">
                                 <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 rounded-lg text-[8px] font-black uppercase tracking-widest">{task.type}</span>
                                 <div className={`w-2 h-2 rounded-full ${task.priority === 'Critical' ? 'bg-red-500' : 'bg-slate-700'}`}></div>
                              </div>
                              <h5 className="text-[13px] font-bold text-white leading-snug group-hover:text-indigo-400 transition-colors">{task.title}</h5>
                              
                              <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                                 {assignee && (
                                   <div className="flex items-center gap-2 flex-1 overflow-hidden">
                                      <img src={assignee.avatar} className="w-8 h-8 rounded-lg bg-slate-800 border border-white/5" />
                                      <div className="truncate">
                                         <p className="text-[10px] font-black text-white leading-none">{assignee.name}</p>
                                         <p className="text-[7px] font-bold text-slate-500 uppercase tracking-widest mt-1 truncate">{assignee.role}</p>
                                      </div>
                                   </div>
                                 )}
                                 <select 
                                    className="bg-slate-950/50 text-[8px] font-black uppercase outline-none text-indigo-400 cursor-pointer p-2 rounded-xl border border-white/5"
                                    value={task.status}
                                    onChange={(e) => updateTaskStatus(task.id, e.target.value as TaskStatus)}
                                 >
                                    <option value="Todo">Todo</option>
                                    <option value="In Progress">Active</option>
                                    <option value="Review">Review</option>
                                    <option value="Done">Done</option>
                                 </select>
                              </div>
                           </div>
                          );
                        })}
                     </div>
                  </div>
               ))}
            </div>
          </div>
        )}

        {/* Dynamic Forms for Ideation / Discovery */}
        {(activeSection === 'ideation' || activeSection === 'discovery') && currentProtocol && (
          <div className="max-w-3xl mx-auto space-y-16 animate-in slide-in-from-bottom-8 duration-700 pb-20">
             <header className="text-center space-y-4">
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-indigo-500">{currentProtocol.label}</p>
                <h1 className="text-5xl lg:text-6xl font-black uppercase tracking-tighter text-white">Venture Synthesis</h1>
                <p className="text-slate-400 font-medium px-4">{currentProtocol.instruction}</p>
             </header>
             <div className="space-y-8">
                {currentProtocol.questions.map(q => (
                  <div key={q.id} className="glass-card p-10 rounded-[3rem] space-y-6">
                    <label className="text-xl font-black text-white uppercase tracking-tight block">{q.text}</label>
                    <textarea 
                      className="w-full bg-slate-900/50 border-none rounded-2xl p-6 text-slate-200 text-sm focus:ring-2 ring-indigo-500/30 outline-none h-40 resize-none transition-all"
                      placeholder={q.placeholder}
                      value={userAnswers[q.id] || ''}
                      onChange={(e) => handleInputChange(q.id, e.target.value)}
                    />
                    <button onClick={() => handleInputChange(q.id, q.example)} className="text-[10px] font-bold text-indigo-400 hover:text-white uppercase transition-colors active:scale-95">Load Strategic Benchmark</button>
                  </div>
                ))}
                <button 
                  onClick={activeSection === 'discovery' ? triggerSynthesis : () => setActiveSection('discovery')}
                  className="w-full py-8 bg-indigo-600 text-white rounded-[2.5rem] font-black text-sm uppercase tracking-[0.4em] shadow-2xl hover:bg-slate-900 border-4 border-transparent hover:border-indigo-600 transition-all active:scale-95"
                >
                  {activeSection === 'discovery' ? 'Synchronize Strategix Dossier' : 'Advance Intelligence'}
                </button>
             </div>
          </div>
        )}

        {/* Dashboard */}
        {activeSection === 'dashboard' && nexusData && (
          <div className="space-y-12 animate-in fade-in duration-500 pb-20">
             <header className="flex justify-between items-start">
               <div>
                  <h1 className="text-5xl font-black tracking-tighter text-white uppercase mb-2">{nexusData.projectName}</h1>
                  <p className="text-slate-400 font-medium">Enterprise Product Ecosystem • Health Score: {nexusData.healthScore}%</p>
               </div>
               <button onClick={logout} className="text-[10px] font-black text-red-500 uppercase tracking-widest border border-red-500/20 px-4 py-2 rounded-xl">Terminate Session</button>
             </header>
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="glass-card p-12 rounded-[4rem] space-y-8 border-l-8 border-indigo-600 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 blur-3xl rounded-full"></div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500">Core Vision</p>
                  <p className="text-3xl font-bold text-white italic leading-tight">"{nexusData.concept.vision}"</p>
                  <div className="pt-8 border-t border-slate-800">
                    <p className="text-[10px] font-black text-slate-500 mb-2 uppercase tracking-widest">Target Persona</p>
                    <p className="text-white text-lg font-bold">{userAnswers['persona'] || 'Pending'}</p>
                  </div>
                </div>
                <div className="glass-card p-12 rounded-[4rem] space-y-8">
                  <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500">Success Infrastructure</p>
                  <p className="text-3xl font-black text-white">{nexusData.northStarMetric.name}</p>
                  <p className="text-slate-400 text-sm">{nexusData.northStarMetric.definition}</p>
                  <div className="pt-8 border-t border-slate-800 grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-[10px] font-black text-slate-500 mb-2 uppercase tracking-widest">Primary KPI</p>
                      <p className="text-white text-lg font-bold">{userAnswers['success_kpis'] || 'Pending'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-500 mb-2 uppercase tracking-widest">Constraints</p>
                      <p className="text-white text-[12px] truncate">{userAnswers['constraints'] || 'None'}</p>
                    </div>
                  </div>
                </div>
             </div>
          </div>
        )}

        {/* Intelligence Recon */}
        {activeSection === 'market' && nexusData && (
          <div className="space-y-12 animate-in fade-in duration-500 pb-20">
            <header>
               <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Intelligence Recon</h1>
               <p className="text-slate-400 font-medium mt-2">Market landscape and competitive advantages.</p>
            </header>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
               <div className="glass-card p-10 rounded-[3rem] space-y-8">
                  <h3 className="text-2xl font-black text-white uppercase tracking-tight">SWOT Matrix</h3>
                  <div className="grid grid-cols-2 gap-4">
                     {['strengths', 'weaknesses', 'opportunities', 'threats'].map((key) => (
                        <div key={key} className="p-6 bg-slate-900/50 rounded-2xl border border-slate-800">
                           <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-3">{key}</p>
                           <ul className="text-xs space-y-2 text-slate-400">
                              {(nexusData.marketIntelligence?.swot as any)?.[key]?.map((item: string, i: number) => (
                                 <li key={i} className="flex gap-2">/ {item}</li>
                              ))}
                           </ul>
                        </div>
                     ))}
                  </div>
               </div>
               <div className="glass-card p-10 rounded-[3rem] space-y-8">
                  <h3 className="text-2xl font-black text-white uppercase tracking-tight">Competitor Tracking</h3>
                  <div className="space-y-4">
                     {nexusData.marketIntelligence?.competitors?.map((comp, i) => (
                        <div key={i} className="flex justify-between items-center p-6 bg-slate-900/50 rounded-2xl border border-slate-800 hover:border-indigo-500/50 transition-colors">
                           <div>
                              <p className="text-lg font-black text-white">{comp.name}</p>
                              <p className="text-xs text-slate-500 italic">{comp.advantage}</p>
                           </div>
                           <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase ${comp.threatLevel === 'High' ? 'bg-red-500/10 text-red-500' : 'bg-indigo-500/10 text-indigo-500'}`}>
                              {comp.threatLevel}
                           </span>
                        </div>
                     ))}
                  </div>
               </div>
            </div>
          </div>
        )}

        {/* Requirements Forge */}
        {activeSection === 'backlog' && nexusData && (
          <div className="animate-in fade-in duration-500 pb-20">
            <header className="mb-12">
               <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Requirements Forge</h1>
               <p className="text-slate-400 font-medium mt-2">AI-Prioritized Feature Set based on RICE scores.</p>
            </header>
            <div className="glass-card rounded-[3rem] overflow-hidden bg-white/5 border border-white/10">
              <BacklogTable items={nexusData.backlog} onSelectItem={() => {}} />
            </div>
          </div>
        )}

        {/* Roadmap */}
        {activeSection === 'roadmap' && nexusData && (
          <div className="space-y-12 animate-in fade-in duration-500 pb-20">
            <header>
               <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Strategic Roadmap</h1>
               <p className="text-slate-400 font-medium mt-2">Phased release planning and long-term focus.</p>
            </header>
            <div className="space-y-8 relative before:absolute before:left-8 before:top-4 before:bottom-4 before:w-px before:bg-slate-800">
               {nexusData.roadmap.map((phase, i) => (
                  <div key={i} className="relative pl-24 group">
                     <div className="absolute left-8 top-10 -translate-x-1/2 w-4 h-4 bg-indigo-600 rounded-full border-4 border-slate-950 group-hover:scale-125 transition-all"></div>
                     <div className="glass-card p-10 rounded-[3rem] border border-slate-900 group-hover:gradient-border transition-all">
                        <div className="flex justify-between items-start mb-6">
                           <div>
                              <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-1">{phase.duration}</p>
                              <h4 className="text-3xl font-black text-white uppercase">{phase.phase}</h4>
                           </div>
                           <span className="bg-slate-900 text-slate-500 px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-slate-800">{phase.focus}</span>
                        </div>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           {phase.items.map((item, j) => (
                              <li key={j} className="flex gap-4 items-center text-sm text-slate-400">
                                 <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></div>
                                 {item}
                              </li>
                           ))}
                        </ul>
                     </div>
                  </div>
               ))}
            </div>
          </div>
        )}

        {/* Stakeholder Nexus */}
        {activeSection === 'stakeholders' && nexusData && (
          <div className="space-y-12 animate-in fade-in duration-700 pb-20">
             <div className="flex flex-wrap gap-4 p-2 bg-slate-900 rounded-[2.5rem] w-fit">
                {(['CEO', 'ENG', 'MKT', 'OPS'] as const).map(role => (
                   <button 
                     key={role} onClick={() => setStakeholderRole(role)}
                     className={`px-8 py-4 rounded-[1.8rem] text-[10px] font-black uppercase tracking-widest transition-all ${stakeholderRole === role ? 'bg-indigo-600 text-white shadow-xl' : 'text-slate-500 hover:text-white'}`}
                   >
                     {role} Nexus
                   </button>
                ))}
             </div>
             <div className="grid grid-cols-1 gap-10">
                {stakeholderRole === 'CEO' && nexusData.communicationPack?.ceoReport && (
                  <div className="glass-card p-12 rounded-[4rem] space-y-10 animate-in fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                       <div className="space-y-4">
                          <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500">ROI Forecast</p>
                          <h3 className="text-5xl font-black text-white">{nexusData.communicationPack.ceoReport.projectedROI}</h3>
                       </div>
                       <div className="space-y-4">
                          <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500">Strategic Alignment</p>
                          <p className="text-slate-400 text-sm leading-relaxed">{nexusData.communicationPack.ceoReport.strategicAlignment}</p>
                       </div>
                    </div>
                    <div className="space-y-4 pt-10 border-t border-slate-800">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Executive Summary</p>
                        <p className="text-slate-300 leading-relaxed font-medium">{nexusData.communicationPack.ceoReport.executiveSummary}</p>
                    </div>
                  </div>
                )}
                {stakeholderRole === 'ENG' && nexusData.communicationPack?.engReport && (
                  <div className="glass-card p-12 rounded-[4rem] space-y-10 animate-in fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                       <div className="space-y-6">
                          <h4 className="text-xl font-black text-white uppercase">Architecture Principles</h4>
                          <p className="text-slate-400 text-sm leading-relaxed">{nexusData.communicationPack.engReport.architecturePrinciples}</p>
                       </div>
                       <div className="space-y-6">
                          <h4 className="text-xl font-black text-white uppercase">Database Schema</h4>
                          <pre className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-indigo-300 text-xs overflow-x-auto whitespace-pre-wrap">{nexusData.communicationPack.engReport.databaseSchema}</pre>
                       </div>
                    </div>
                  </div>
                )}
             </div>
          </div>
        )}
      </main>

      {/* FIXED AI ADVISOR SIDEBAR */}
      <aside className={`fixed right-0 top-0 h-screen w-96 bg-slate-900 border-l border-white/5 transition-transform duration-500 ease-in-out z-50 flex flex-col ${showAdvisor ? 'translate-x-0' : 'translate-x-full'}`}>
        <header className="p-10 border-b border-white/5 flex justify-between items-center bg-slate-900/50 backdrop-blur-md">
          <div>
            <h3 className="text-[11px] font-black text-indigo-500 uppercase tracking-[0.5em]">Advisor AI</h3>
            <p className="text-[10px] font-bold text-slate-500 mt-1 uppercase tracking-widest">{ADVISOR_METADATA[activeSection]?.persona || "Active Status"}</p>
          </div>
          <button onClick={() => setShowAdvisor(false)} className="p-3 bg-slate-800 rounded-full hover:bg-slate-700 transition-all text-slate-500 active:scale-95">×</button>
        </header>
        
        <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-10 space-y-8 no-scrollbar pb-32">
          <div className="bg-indigo-600/10 p-8 rounded-[2.5rem] border border-indigo-500/20">
              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4">Master Instruction</p>
              <p className="text-sm text-slate-300 italic font-medium leading-relaxed">"{ADVISOR_METADATA[activeSection]?.tip || "Focus on your strategic inputs."}"</p>
          </div>
          {advisorChat.map((m, i) => (
            <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} space-y-2`}>
              <div className={`max-w-[90%] p-5 rounded-[2rem] text-[13px] font-medium leading-relaxed ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-br-none shadow-lg' : 'bg-slate-800 text-slate-300 rounded-bl-none border border-white/5 shadow-sm'}`}>
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <div className="p-10 absolute bottom-0 left-0 w-full bg-slate-900 border-t border-white/5">
          <form onSubmit={handleAdvisorChat} className="relative">
              <input value={advisorInput} onChange={e => setAdvisorInput(e.target.value)} placeholder="Consult the Mentor..." className="w-full bg-slate-950 border border-white/5 rounded-full py-5 px-8 text-xs outline-none focus:ring-2 ring-indigo-500/30 text-white transition-all shadow-inner" />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center hover:bg-indigo-500 text-white transition-all active:scale-95 shadow-lg shadow-indigo-600/30">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </button>
          </form>
        </div>
      </aside>

      {!showAdvisor && (
        <button 
          onClick={() => setShowAdvisor(true)}
          className="fixed bottom-8 right-8 w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-90 transition-all z-40 text-white border-4 border-slate-950"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
        </button>
      )}
    </div>
  );
};

export default App;
