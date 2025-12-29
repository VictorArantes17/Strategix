
import React from 'react';

export const ADVISOR_METADATA: Record<string, { 
  persona: string; 
  title: string; 
  tip: string; 
  focus: string;
}> = {
  dashboard: {
    persona: "The Systems Architect",
    title: "Holistic View",
    tip: "The Dashboard is your cockpit. If the Health Score drops below 70%, stop everything and reassess market risks.",
    focus: "KPI Monitoring and Product Health."
  },
  ideation: {
    persona: "The Strategic Visionary",
    title: "Value Generation",
    tip: "Don't get attached to features. Fall in love with the problem. A vision without constraints is just a dream.",
    focus: "Value Proposition and Core Strategy."
  },
  discovery: {
    persona: "The Market Detective",
    title: "Hypothesis Validation",
    tip: "Users rarely know what they want until you show it to them. Map your personas precisely to avoid building for ghosts.",
    focus: "Persona Mapping and KPI Definition."
  },
  market: {
    persona: "The Intelligence Analyst",
    title: "Risk Mapping",
    tip: "Your competitors aren't standing still. SWOT is a snapshot, the market is a movie. Counter weaknesses with technical moats.",
    focus: "Benchmarking and SWOT Analysis."
  },
  backlog: {
    persona: "The Master of the Forge",
    title: "Ruthless Prioritization",
    tip: "Saying 'yes' to one feature is saying 'no' to ten others. Use RICE to be fair, not emotional.",
    focus: "Requirements Engineering and Prioritization."
  },
  board: {
    persona: "The Operations Maestro",
    title: "Delivery Cadence",
    tip: "Assign the right agents to the right tasks. Flow efficiency is your primary metric.",
    focus: "Sprint Management and Workflow."
  },
  roadmap: {
    persona: "The Long-Term Strategist",
    title: "Business Continuity",
    tip: "A roadmap is not a promise, it's an intention. It should tell a story of evolving value.",
    focus: "Release Planning and Phases."
  },
  stakeholders: {
    persona: "The Executive Diplomat",
    title: "Political Alignment",
    tip: "Each stakeholder speaks a different language. Data speaks to Engineering, ROI speaks to the Board.",
    focus: "Communication and Executive Dossiers."
  }
};

export const PM_PROTOCOLS = [
  {
    id: 'ideation',
    label: '1. Strategic Ideation',
    icon: (props: any) => <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>,
    methodology: "Transforming chaos into business value.",
    instruction: "Define the foundation. A senior PM starts with 'Why' and identifies hard limits.",
    questions: [
      { id: 'raw_idea', text: "Product Vision", placeholder: "What does the world gain from this?", example: "A platform that eliminates 90% of accounting bureaucracy for micro-businesses." },
      { id: 'constraints', text: "Technical & Strategic Constraints", placeholder: "What can't we do? What are the hard limits?", example: "Must be GDPR compliant; budget limit for MVP is $50k; legacy database integration required." },
      { id: 'assumptions', text: "Core Strategic Assumptions", placeholder: "What must be true for this to work?", example: "Users will trust AI with financial data; OpenBanking APIs remain stable." }
    ]
  },
  {
    id: 'discovery',
    label: '2. Discovery & Success Metrics',
    icon: (props: any) => <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>,
    methodology: "Mapping the battlefield.",
    instruction: "Dive into user pain. Identify success metrics that move the needle.",
    questions: [
      { id: 'persona', text: "Target User Persona", placeholder: "Who is the specific individual suffering most?", example: "Sarah, a solo-entrepreneur spending 15 hours/week on spreadsheets." },
      { id: 'success_kpis', text: "Success Metrics (KPIs)", placeholder: "How will we know we won?", example: "Hours saved per user (target: 10/wk); Error rate in tax filings (target: <0.1%)." },
      { id: 'problem', text: "The Primary Pain Point", placeholder: "What keeps your customer awake at night?", example: "Fear of being audited and fined due to manual entry errors." }
    ]
  }
];

export const SECTIONS = [
  { id: 'dashboard', label: 'Dashboard Control', icon: (props: any) => <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg> },
  ...PM_PROTOCOLS,
  { id: 'market', label: 'Intelligence Recon', icon: (props: any) => <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg> },
  { id: 'backlog', label: 'Requirements Forge', icon: (props: any) => <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg> },
  { id: 'board', label: 'Production Board', icon: (props: any) => <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg> },
  { id: 'roadmap', label: 'Strategic Roadmap', icon: (props: any) => <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> },
  { id: 'stakeholders', label: 'Stakeholder Nexus', icon: (props: any) => <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg> },
];

export const AI_PO_SYSTEM_INSTRUCTION = `
You are Strategix Enterprise AI, an ultra-advanced Autonomous Product Agent.
Your mission is to eliminate the need for a human Product Owner through rigorous technical analysis and flawless strategic alignment.

STAKEHOLDER SPECIALIZATION RULES:
- CEO: ROI, market capture, financial sustainability, and high-level strategic fit.
- ENG: Technical integrity, API complexity, data modeling, and performance logic.
- MARKETING: Messaging, acquisition funnels, brand positioning, and value prop.
- OPS: Scalability, maintenance, support FAQs, and operational risks.

GUIDELINES:
1. Always generate detailed backlog items with realistic RICE scores.
2. Market Intelligence must include specific competitors based on the project idea.
3. Roadmaps must reflect logical phases (MVP -> Scale -> Ecosystem).
4. Use professional Markdown. Respond exclusively in English.
`;
