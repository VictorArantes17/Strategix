
export type Section = 'project_hub' | 'dashboard' | 'ideation' | 'discovery' | 'backlog' | 'roadmap' | 'stakeholders' | 'market' | 'board' | 'team';

export type ProductStage = 'Ideation' | 'Validation' | 'Execution' | 'Optimization';

export type TaskStatus = 'Todo' | 'In Progress' | 'Review' | 'Done';

export type TaskType = 'Epic' | 'Feature' | 'User Story' | 'Technical' | 'Bug';

export interface User {
  username: string;
  email: string;
  password?: string;
  joinedAt: string;
}

export interface ProjectMetadata {
  id: string;
  name: string;
  updatedAt: string;
  status: string;
  progress: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
}

export interface FullProductData {
  id: string;
  projectName: string;
  stage: ProductStage;
  healthScore: number;
  lastUpdated: string;
  discoveryAnswers: Record<string, string>;
  team: TeamMember[];
  concept: {
    vision: string;
    elevatorPitch: string;
    targetMarketSize: string;
  };
  northStarMetric: { name: string; definition: string; target: string };
  roadmap: { phase: string; focus: string; duration: string; items: string[] }[];
  backlog: BacklogItem[];
  communicationPack: { 
    ceoReport: { executiveSummary: string; financialOutlook: string; strategicAlignment: string; projectedROI: string };
    engReport: { techVision: string; architecturePrinciples: string; apiEndpoints: string[]; databaseSchema: string; logicFlow: string };
    marketingReport: { valueProposition: string; messagingHouse: string; launchPlan: string; acquisitionFunnel: string };
    opsReport: { supportFaq: string; operationalRisks: string; userEmpathyGuide: string; scalabilityPlan: string };
    finalVerdict: string;
  };
  marketIntelligence?: {
    competitors: { name: string; advantage: string; threatLevel: string }[];
    swot: { strengths: string[]; weaknesses: string[]; opportunities: string[]; threats: string[] };
  };
}

export interface BacklogItem {
  id: string;
  title: string;
  type: TaskType;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: TaskStatus;
  assigneeId?: string;
  reach: number;
  impact: number;
  confidence: number;
  effort: number; 
  estimatedHours: number;
  loggedHours: number;
  reasoning: string;
  functionalBrief?: string;
}
