import {
  AppNotification,
  AssessmentRecord,
  AssessorProfile,
  QualificationPack,
  SyncQueueItem,
  TradeInfo,
  UserAccount,
  WorkerProfile,
} from '@/types';
import { MOCK_WORKERS } from '@/data/mockWorkers';
import { MOCK_ASSESSORS } from '@/data/mockAssessors';
import { MOCK_ASSESSMENTS, MOCK_NOTIFICATIONS } from '@/data/mockAssessments';
import { MOCK_QUALIFICATION_PACKS, SUPPORTED_TRADES } from '@/data/mockQualifications';

const STORAGE_KEY = 'skillset_ai_demo_state_v1';

export interface PersistedPlatformState {
  currentUser: UserAccount | null;
  registeredUsers: UserAccount[];
  workers: WorkerProfile[];
  assessors: AssessorProfile[];
  assessments: AssessmentRecord[];
  trades: TradeInfo[];
  qualificationPacks: QualificationPack[];
  notifications: AppNotification[];
  offlineMode: boolean;
  syncQueue: SyncQueueItem[];
  lastLocalSaveAt: string | null;
}

export function getInitialPlatformState(): PersistedPlatformState {
  return {
    currentUser: null,
    registeredUsers: [],
    workers: MOCK_WORKERS,
    assessors: MOCK_ASSESSORS,
    assessments: MOCK_ASSESSMENTS,
    trades: SUPPORTED_TRADES,
    qualificationPacks: MOCK_QUALIFICATION_PACKS,
    notifications: MOCK_NOTIFICATIONS,
    offlineMode: false,
    syncQueue: [],
    lastLocalSaveAt: null,
  };
}

export function loadPlatformState(): PersistedPlatformState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialPlatformState();
    const parsed = JSON.parse(raw) as Partial<PersistedPlatformState>;
    const defaults = getInitialPlatformState();
    return {
      ...defaults,
      ...parsed,
      workers: parsed.workers && parsed.workers.length > 0 ? parsed.workers : defaults.workers,
      assessors: parsed.assessors && parsed.assessors.length > 0 ? parsed.assessors : defaults.assessors,
      assessments: parsed.assessments && parsed.assessments.length > 0 ? parsed.assessments : defaults.assessments,
      trades: parsed.trades && parsed.trades.length > 0 ? parsed.trades : defaults.trades,
      qualificationPacks:
        parsed.qualificationPacks && parsed.qualificationPacks.length > 0
          ? parsed.qualificationPacks
          : defaults.qualificationPacks,
      notifications: parsed.notifications ?? defaults.notifications,
      syncQueue: parsed.syncQueue ?? [],
      registeredUsers: parsed.registeredUsers ?? [],
    };
  } catch {
    return getInitialPlatformState();
  }
}

export function savePlatformState(state: PersistedPlatformState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Handle storage quota gracefully in demo mode
  }
}

export function clearPlatformState(): PersistedPlatformState {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return getInitialPlatformState();
}
