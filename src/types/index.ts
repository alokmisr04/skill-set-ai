export type UserRole = 'worker' | 'assessor' | 'admin';

export type AssessmentStatus =
  | 'Not Started'
  | 'Profile Submitted'
  | 'AI Mapping Completed'
  | 'Assessment Scheduled'
  | 'Under Evaluation'
  | 'Verified';

export type EvidenceCategory =
  | 'Practical Work'
  | 'Tools Used'
  | 'Completed Projects'
  | 'Experience Proof'
  | 'Safety Practices';

export type VerificationStatus = 'Pending Review' | 'Verified' | 'Needs Clarification';

export type RubricScore = 0 | 1 | 2 | 3 | 4;

export type TradeName =
  | 'Electrician'
  | 'Plumber'
  | 'Carpenter'
  | 'Welder'
  | 'Tailor'
  | 'Mason'
  | 'Automotive Technician';

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  password?: string;
  role: UserRole;
  state: string;
  district: string;
  preferredLanguage: string;
  status: 'Active' | 'Suspended';
  createdAt: string;
  avatarInitials: string;
}

export interface ExperienceDeclaration {
  fullName: string;
  age: number;
  gender?: string;
  state: string;
  district: string;
  preferredLanguage: string;
  primaryTrade: TradeName;
  yearsOfExperience: number;
  currentOccupation: string;
  previousEmployment: string;
  workType: 'Residential' | 'Commercial' | 'Industrial' | 'Self-Employed' | 'Mixed';
  skillsPossessed: string[];
  toolsUsed: string[];
  trainingHistory: string;
  narrative: string;
  isDraft: boolean;
  submittedAt?: string;
}

export interface CompetencyMappingItem {
  id: string;
  extractedSkill: string;
  matchedCompetency: string;
  qualificationReference: string; // Clearly labeled as Demo Reference
  matchConfidence: number; // 0-100
  status: 'Matched' | 'Partial Match' | 'Confirmed' | 'Edited';
  rationale: string;
}

export interface AISkillMappingResult {
  workerId: string;
  analysedAt: string;
  extractedSkills: string[];
  suggestedTrade: TradeName;
  suggestedNsqfLevel: string; // e.g., "NSQF Level 4 (Demo Reference)"
  qualificationPackRef: string; // e.g., "DEMO-QP-ELE-01 (Demonstration Reference Only)"
  qualificationTitle: string;
  overallConfidence: number;
  mappings: CompetencyMappingItem[];
  missingCompetencies: {
    name: string;
    recommendation: string;
  }[];
  confirmed: boolean;
  confirmedAt?: string;
}

export interface EvidenceItem {
  id: string;
  workerId: string;
  fileName: string;
  fileType: 'image' | 'video' | 'document';
  mimeType: string;
  fileSizeLabel: string;
  category: EvidenceCategory;
  uploadedAt: string;
  verificationStatus: VerificationStatus;
  previewUrl?: string;
  description?: string;
  assessorNote?: string;
}

export interface PracticalTask {
  id: string;
  title: string;
  description: string;
  competency: string;
  criteria: string;
  maxMarks: number;
  aiSuggestedScore: RubricScore;
  aiSuggestionReason: string;
  score: RubricScore | null;
  assessorComments: string;
  overriddenAi: boolean;
  overrideJustification?: string;
  evidenceIds: string[];
  verified: boolean;
  status: 'Pending' | 'Completed' | 'Verified';
}

export interface RadarSkillScores {
  technicalKnowledge: number;
  practicalExecution: number;
  safetyAwareness: number;
  troubleshooting: number;
  equipmentHandling: number;
}

export interface AssessmentRecord {
  id: string;
  workerId: string;
  workerName: string;
  trade: TradeName;
  assessorId: string;
  assessorName: string;
  scheduledDate: string;
  assessmentCenter: string;
  mode: 'In-Person Practical' | 'Hybrid Observation';
  status: AssessmentStatus;
  tasks: PracticalTask[];
  overallRemarks: string;
  recommendationStatus:
    | 'Pending Evaluation'
    | 'Recommended for Certification'
    | 'Needs Gap Training'
    | 'Awaiting Admin Approval'
    | 'Approved (Recommendation Issued)';
  radarScores: RadarSkillScores;
  submittedAt?: string;
  approvedAt?: string;
  history: {
    date: string;
    event: string;
    actor: string;
  }[];
}

export interface WorkerProfile {
  id: string;
  account: UserAccount;
  profileCompletion: number;
  assessmentStatus: AssessmentStatus;
  assignedAssessorId: string;
  experience: ExperienceDeclaration;
  aiMapping: AISkillMappingResult | null;
  evidence: EvidenceItem[];
  recentActivities: {
    id: string;
    title: string;
    timestamp: string;
    type: 'info' | 'success' | 'warning';
  }[];
}

export interface AssessorProfile {
  id: string;
  account: UserAccount;
  assessorCode: string;
  accreditedTrades: TradeName[];
  yearsExperience: number;
  assignedCount: number;
  completedCount: number;
  rating: number;
  centerLocation: string;
}

export interface TradeInfo {
  id: string;
  name: TradeName;
  sector: string;
  description: string;
  nsqfRange: string;
  demoQpCode: string;
  coreCompetencies: string[];
  active: boolean;
  candidatesCount: number;
}

export interface QualificationPack {
  id: string;
  demoCode: string;
  title: string;
  trade: TradeName;
  nsqfLevel: string;
  minExperienceYears: number;
  competencies: {
    code: string;
    name: string;
    criteria: string;
  }[];
  isDemoData: true;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'info' | 'success' | 'warning';
  link?: string;
}

export interface SyncQueueItem {
  id: string;
  action: string;
  entity: string;
  createdAt: string;
  payloadSummary: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info' | 'warning';
}
