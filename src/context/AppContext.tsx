import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AISkillMappingResult,
  AppNotification,
  AssessmentRecord,
  AssessmentStatus,
  AssessorProfile,
  EvidenceItem,
  ExperienceDeclaration,
  QualificationPack,
  SyncQueueItem,
  ToastMessage,
  TradeInfo,
  TradeName,
  UserAccount,
  VerificationStatus,
  WorkerProfile,
} from '@/types';
import {
  clearPlatformState,
  loadPlatformState,
  PersistedPlatformState,
  savePlatformState,
} from '@/services/assessmentService';
import { authenticateUser } from '@/services/authService';
import { MOCK_QUALIFICATION_PACKS } from '@/data/mockQualifications';

interface RegisterPayload {
  fullName: string;
  mobile: string;
  email: string;
  password: string;
  state: string;
  district: string;
  preferredLanguage: string;
  role: 'worker' | 'assessor';
  primaryTrade?: TradeName;
}

interface AppContextValue {
  state: PersistedPlatformState;
  toasts: ToastMessage[];
  aiAssistantOpen: boolean;
  setAiAssistantOpen: (open: boolean) => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  login: (email: string, password: string) => { ok: true; user: UserAccount } | { ok: false; error: string };
  register: (payload: RegisterPayload) => { ok: true; user: UserAccount } | { ok: false; error: string };
  logout: () => void;
  toggleOfflineMode: (forceOffline?: boolean) => void;
  flushLocalSyncQueue: () => void;
  resetDemoData: () => void;

  // Worker helpers
  getCurrentWorker: () => WorkerProfile | undefined;
  saveWorkerExperience: (workerId: string, exp: ExperienceDeclaration, asDraft: boolean) => void;
  saveWorkerAiMapping: (workerId: string, mapping: AISkillMappingResult, confirm?: boolean) => void;
  addWorkerEvidence: (workerId: string, item: Omit<EvidenceItem, 'id' | 'workerId' | 'uploadedAt'>) => void;
  removeWorkerEvidence: (workerId: string, evidenceId: string) => void;
  attachEvidenceToTask: (assessmentId: string, taskId: string, evidenceId: string) => void;

  // Assessor helpers
  updateEvidenceVerification: (
    workerId: string,
    evidenceId: string,
    status: VerificationStatus,
    note?: string
  ) => void;
  saveAssessmentEvaluation: (
    assessmentId: string,
    updated: Partial<AssessmentRecord>,
    actionType: 'save' | 'request_evidence' | 'complete' | 'submit_approval',
    evidenceRequestNote?: string
  ) => void;

  // Admin helpers
  toggleUserStatus: (role: 'worker' | 'assessor', id: string) => void;
  assignAssessorToWorker: (workerId: string, assessorId: string) => void;
  addOrUpdateTrade: (trade: TradeInfo) => void;
  addQualificationPack: (qp: Omit<QualificationPack, 'id' | 'isDemoData'>) => void;
  approveAssessmentReport: (assessmentId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (userId: string) => void;
  updateCurrentUserProfile: (updates: Partial<UserAccount>) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedPlatformState>(() => loadPlatformState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);

  // Sync browser native online/offline events when not manually forced
  useEffect(() => {
    const handleOffline = () => {
      setState((prev) => ({ ...prev, offlineMode: true }));
    };
    const handleOnline = () => {
      setState((prev) => ({ ...prev, offlineMode: false }));
    };
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  useEffect(() => {
    savePlatformState(state);
  }, [state]);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const queueOrSave = useCallback(
    (prev: PersistedPlatformState, action: string, entity: string, payloadSummary: string): Partial<PersistedPlatformState> => {
      const now = new Date().toISOString();
      if (!prev.offlineMode) {
        return { lastLocalSaveAt: now };
      }
      const item: SyncQueueItem = {
        id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        action,
        entity,
        createdAt: now,
        payloadSummary,
      };
      return {
        lastLocalSaveAt: now,
        syncQueue: [item, ...prev.syncQueue],
      };
    },
    []
  );

  const login = (email: string, password: string) => {
    const res = authenticateUser(email, password, state.registeredUsers);
    if (!res.ok) return res;
    setState((prev) => ({ ...prev, currentUser: res.user }));
    addToast({
      title: `Welcome back, ${res.user.fullName}`,
      description: `Signed in as ${res.user.role.toUpperCase()}`,
      variant: 'success',
    });
    return res;
  };

  const register = (payload: RegisterPayload) => {
    const exists =
      state.registeredUsers.some((u) => u.email.toLowerCase() === payload.email.toLowerCase()) ||
      state.workers.some((w) => w.account.email.toLowerCase() === payload.email.toLowerCase()) ||
      state.assessors.some((a) => a.account.email.toLowerCase() === payload.email.toLowerCase());

    if (exists) {
      return { ok: false as const, error: 'An account with this email already exists.' };
    }

    const initials = payload.fullName
      .split(' ')
      .map((s) => s[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const newId = `${payload.role === 'worker' ? 'w' : 'a'}-${Date.now()}`;
    const newAccount: UserAccount = {
      id: newId,
      fullName: payload.fullName,
      email: payload.email,
      mobile: payload.mobile,
      password: payload.password,
      role: payload.role,
      state: payload.state,
      district: payload.district,
      preferredLanguage: payload.preferredLanguage,
      status: 'Active',
      createdAt: new Date().toISOString().split('T')[0],
      avatarInitials: initials || 'US',
    };

    setState((prev) => {
      if (payload.role === 'worker') {
        const trade: TradeName = payload.primaryTrade || 'Electrician';
        const qp = MOCK_QUALIFICATION_PACKS.find((q) => q.trade === trade) || MOCK_QUALIFICATION_PACKS[0];
        const newWorker: WorkerProfile = {
          id: newId,
          account: newAccount,
          profileCompletion: 30,
          assessmentStatus: 'Not Started',
          assignedAssessorId: 'a-anita',
          experience: {
            fullName: payload.fullName,
            age: 28,
            state: payload.state,
            district: payload.district,
            preferredLanguage: payload.preferredLanguage,
            primaryTrade: trade,
            yearsOfExperience: 2,
            currentOccupation: '',
            previousEmployment: '',
            workType: 'Self-Employed',
            skillsPossessed: [],
            toolsUsed: [],
            trainingHistory: '',
            narrative: '',
            isDraft: true,
          },
          aiMapping: null,
          evidence: [],
          recentActivities: [
            {
              id: `act-${Date.now()}`,
              title: 'Registered on SkillSet AI RPL Platform',
              timestamp: 'Just now',
              type: 'info',
            },
          ],
        };

        const newAssessment: AssessmentRecord = {
          id: `asmt-${Date.now()}`,
          workerId: newId,
          workerName: payload.fullName,
          trade,
          assessorId: 'a-anita',
          assessorName: 'Anita Sharma',
          scheduledDate: 'Pending Scheduling',
          assessmentCenter: 'To be assigned based on District',
          mode: 'In-Person Practical',
          status: 'Not Started',
          overallRemarks: '',
          recommendationStatus: 'Pending Evaluation',
          radarScores: {
            technicalKnowledge: 50,
            practicalExecution: 50,
            safetyAwareness: 50,
            troubleshooting: 50,
            equipmentHandling: 50,
          },
          history: [{ date: new Date().toISOString().split('T')[0], event: 'Candidate registered', actor: payload.fullName }],
          tasks: qp.competencies.map((comp, idx) => ({
            id: `task-${Date.now()}-${idx}`,
            title: comp.name,
            description: comp.criteria,
            competency: comp.name,
            criteria: comp.criteria,
            maxMarks: 4,
            aiSuggestedScore: 3,
            aiSuggestionReason: 'Preliminary baseline awaiting experience submission.',
            score: null,
            assessorComments: '',
            overriddenAi: false,
            evidenceIds: [],
            verified: false,
            status: 'Pending',
          })),
        };

        return {
          ...prev,
          currentUser: newAccount,
          registeredUsers: [...prev.registeredUsers, newAccount],
          workers: [newWorker, ...prev.workers],
          assessments: [newAssessment, ...prev.assessments],
        };
      } else {
        const newAssessor: AssessorProfile = {
          id: newId,
          account: newAccount,
          assessorCode: `ASR-NEW-${Math.floor(100 + Math.random() * 899)}`,
          accreditedTrades: ['Electrician', 'Plumber'],
          yearsExperience: 6,
          assignedCount: 0,
          completedCount: 0,
          rating: 4.8,
          centerLocation: `${payload.district}, ${payload.state} RPL Centre`,
        };
        return {
          ...prev,
          currentUser: newAccount,
          registeredUsers: [...prev.registeredUsers, newAccount],
          assessors: [newAssessor, ...prev.assessors],
        };
      }
    });

    addToast({
      title: 'Registration Successful',
      description: `Account created for ${payload.fullName} (${payload.role}).`,
      variant: 'success',
    });

    return { ok: true as const, user: newAccount };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUser: null }));
    addToast({ title: 'Signed out', description: 'You have been logged out safely.', variant: 'info' });
  };

  const toggleOfflineMode = (forceOffline?: boolean) => {
    setState((prev) => {
      const nextOffline = forceOffline !== undefined ? forceOffline : !prev.offlineMode;
      addToast({
        title: nextOffline ? 'Offline Mode Simulated' : 'Connectivity Restored (Online)',
        description: nextOffline
          ? 'Drafts and updates will be queued locally in browser storage.'
          : prev.syncQueue.length > 0
          ? `${prev.syncQueue.length} local change(s) ready in sync status panel.`
          : 'Working in connected demonstration mode.',
        variant: nextOffline ? 'warning' : 'success',
      });
      return { ...prev, offlineMode: nextOffline };
    });
  };

  const flushLocalSyncQueue = () => {
    if (state.offlineMode) {
      addToast({
        title: 'Cannot Flush Queue While Offline',
        description: 'Switch connectivity back to Online before resolving queued local drafts.',
        variant: 'warning',
      });
      return;
    }
    const count = state.syncQueue.length;
    setState((prev) => ({
      ...prev,
      syncQueue: [],
      lastLocalSaveAt: new Date().toISOString(),
    }));
    addToast({
      title: 'Local Draft Queue Cleared (Demo Mode)',
      description: `${count} locally staged update(s) committed to LocalStorage state. No external server call was made.`,
      variant: 'info',
    });
  };

  const resetDemoData = () => {
    const fresh = clearPlatformState();
    setState(fresh);
    addToast({
      title: 'Demo Data Reset',
      description: 'All demonstration profiles, assessments, and settings restored to defaults.',
      variant: 'info',
    });
  };

  const getCurrentWorker = () => {
    if (!state.currentUser || state.currentUser.role !== 'worker') return undefined;
    return state.workers.find((w) => w.id === state.currentUser?.id) || state.workers[0];
  };

  const saveWorkerExperience = (workerId: string, exp: ExperienceDeclaration, asDraft: boolean) => {
    setState((prev) => {
      const nextWorkers = prev.workers.map((w) => {
        if (w.id !== workerId) return w;
        const nextStatus: AssessmentStatus =
          asDraft && w.assessmentStatus === 'Not Started'
            ? 'Not Started'
            : !asDraft && (w.assessmentStatus === 'Not Started' || w.assessmentStatus === 'Profile Submitted')
            ? 'Profile Submitted'
            : w.assessmentStatus;
        const completion = asDraft ? Math.max(w.profileCompletion, 65) : Math.max(w.profileCompletion, 85);
        return {
          ...w,
          profileCompletion: completion,
          assessmentStatus: nextStatus,
          account: {
            ...w.account,
            fullName: exp.fullName,
            state: exp.state,
            district: exp.district,
            preferredLanguage: exp.preferredLanguage,
          },
          experience: {
            ...exp,
            isDraft: asDraft,
            submittedAt: asDraft ? exp.submittedAt : new Date().toISOString(),
          },
          recentActivities: [
            {
              id: `act-${Date.now()}`,
              title: asDraft
                ? 'Saved experience declaration draft locally'
                : `Submitted experience declaration (${exp.primaryTrade}, ${exp.yearsOfExperience} yrs)`,
              timestamp: 'Just now',
              type: asDraft ? 'info' : 'success',
            },
            ...w.recentActivities,
          ],
        };
      });

      const syncMeta = queueOrSave(
        prev,
        asDraft ? 'SAVE_DRAFT' : 'SUBMIT_EXPERIENCE',
        'WorkerExperience',
        `${exp.fullName} — ${exp.primaryTrade} (${asDraft ? 'Draft' : 'Submitted'})`
      );

      return {
        ...prev,
        workers: nextWorkers,
        ...syncMeta,
      };
    });

    addToast({
      title: asDraft ? 'Experience Draft Saved Locally' : 'Experience Declaration Submitted',
      description: asDraft
        ? 'Your draft is preserved in browser storage.'
        : 'Proceed to AI Skill Mapping to map your competencies.',
      variant: 'success',
    });
  };

  const saveWorkerAiMapping = (workerId: string, mapping: AISkillMappingResult, confirm = false) => {
    setState((prev) => {
      const nextWorkers = prev.workers.map((w) => {
        if (w.id !== workerId) return w;
        const nextStatus: AssessmentStatus =
          confirm && (w.assessmentStatus === 'Not Started' || w.assessmentStatus === 'Profile Submitted')
            ? 'AI Mapping Completed'
            : w.assessmentStatus;
        return {
          ...w,
          profileCompletion: confirm ? Math.max(w.profileCompletion, 92) : w.profileCompletion,
          assessmentStatus: nextStatus,
          aiMapping: {
            ...mapping,
            confirmed: confirm ? true : mapping.confirmed,
            confirmedAt: confirm ? new Date().toISOString() : mapping.confirmedAt,
          },
          recentActivities: [
            {
              id: `act-${Date.now()}`,
              title: confirm
                ? `Confirmed AI Skill Mapping (${mapping.suggestedTrade})`
                : `Generated AI Skill Mapping (${mapping.extractedSkills.length} skills extracted)`,
              timestamp: 'Just now',
              type: 'success',
            },
            ...w.recentActivities,
          ],
        };
      });

      const syncMeta = queueOrSave(
        prev,
        confirm ? 'CONFIRM_AI_MAPPING' : 'RUN_AI_MAPPING',
        'AISkillMapping',
        `${mapping.suggestedTrade} (${mapping.overallConfidence}% confidence)`
      );

      return { ...prev, workers: nextWorkers, ...syncMeta };
    });

    if (confirm) {
      addToast({
        title: 'Skill Mapping Confirmed',
        description: 'Competency mapping saved to your RPL profile.',
        variant: 'success',
      });
    }
  };

  const addWorkerEvidence = (
    workerId: string,
    item: Omit<EvidenceItem, 'id' | 'workerId' | 'uploadedAt'>
  ) => {
    const newItem: EvidenceItem = {
      ...item,
      id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      workerId,
      uploadedAt: new Date().toISOString().split('T')[0],
    };
    setState((prev) => {
      const nextWorkers = prev.workers.map((w) => {
        if (w.id !== workerId) return w;
        return {
          ...w,
          profileCompletion: Math.min(100, Math.max(w.profileCompletion, 95)),
          evidence: [newItem, ...w.evidence],
          recentActivities: [
            {
              id: `act-${Date.now()}`,
              title: `Uploaded evidence: ${newItem.fileName} (${newItem.category})`,
              timestamp: 'Just now',
              type: 'info',
            },
            ...w.recentActivities,
          ],
        };
      });
      const syncMeta = queueOrSave(prev, 'UPLOAD_EVIDENCE', 'EvidenceItem', `${newItem.fileName} (${newItem.category})`);
      return { ...prev, workers: nextWorkers, ...syncMeta };
    });
    addToast({
      title: 'Evidence Uploaded',
      description: `${item.fileName} added under ${item.category}.`,
      variant: 'success',
    });
  };

  const removeWorkerEvidence = (workerId: string, evidenceId: string) => {
    setState((prev) => ({
      ...prev,
      workers: prev.workers.map((w) =>
        w.id === workerId ? { ...w, evidence: w.evidence.filter((e) => e.id !== evidenceId) } : w
      ),
    }));
    addToast({ title: 'Evidence Removed', variant: 'info' });
  };

  const attachEvidenceToTask = (assessmentId: string, taskId: string, evidenceId: string) => {
    setState((prev) => ({
      ...prev,
      assessments: prev.assessments.map((a) => {
        if (a.id !== assessmentId) return a;
        return {
          ...a,
          tasks: a.tasks.map((t) => {
            if (t.id !== taskId) return t;
            const exists = t.evidenceIds.includes(evidenceId);
            return {
              ...t,
              evidenceIds: exists ? t.evidenceIds : [...t.evidenceIds, evidenceId],
            };
          }),
        };
      }),
    }));
    addToast({ title: 'Evidence Attached to Task', variant: 'success' });
  };

  const updateEvidenceVerification = (
    workerId: string,
    evidenceId: string,
    status: VerificationStatus,
    note?: string
  ) => {
    setState((prev) => {
      const nextWorkers = prev.workers.map((w) => {
        if (w.id !== workerId) return w;
        return {
          ...w,
          evidence: w.evidence.map((e) =>
            e.id === evidenceId ? { ...e, verificationStatus: status, assessorNote: note ?? e.assessorNote } : e
          ),
        };
      });
      const syncMeta = queueOrSave(prev, 'VERIFY_EVIDENCE', 'EvidenceItem', `${evidenceId} -> ${status}`);
      return { ...prev, workers: nextWorkers, ...syncMeta };
    });
    addToast({
      title: `Evidence marked "${status}"`,
      variant: status === 'Verified' ? 'success' : status === 'Needs Clarification' ? 'warning' : 'info',
    });
  };

  const saveAssessmentEvaluation = (
    assessmentId: string,
    updated: Partial<AssessmentRecord>,
    actionType: 'save' | 'request_evidence' | 'complete' | 'submit_approval',
    evidenceRequestNote?: string
  ) => {
    setState((prev) => {
      let targetWorkerId = '';
      let targetWorkerName = '';
      const today = new Date().toISOString().split('T')[0];

      const nextAssessments = prev.assessments.map((a) => {
        if (a.id !== assessmentId) return a;
        targetWorkerId = a.workerId;
        targetWorkerName = a.workerName;

        let nextStatus: AssessmentStatus = updated.status ?? a.status;
        let nextRec = updated.recommendationStatus ?? a.recommendationStatus;
        let eventText = 'Evaluation draft saved';

        if (actionType === 'request_evidence') {
          nextStatus = 'Under Evaluation';
          eventText = `Additional evidence requested: ${evidenceRequestNote || 'Clarification needed'}`;
        } else if (actionType === 'complete') {
          nextStatus = 'Under Evaluation';
          eventText = 'Assessor marked practical tasks complete';
        } else if (actionType === 'submit_approval') {
          nextStatus = 'Verified';
          nextRec = 'Awaiting Admin Approval';
          eventText = 'Evaluation submitted for Administrator approval';
        }

        return {
          ...a,
          ...updated,
          status: nextStatus,
          recommendationStatus: nextRec,
          submittedAt: actionType === 'submit_approval' ? new Date().toISOString() : a.submittedAt,
          history: [{ date: today, event: eventText, actor: a.assessorName }, ...a.history],
        };
      });

      const nextWorkers = prev.workers.map((w) => {
        if (w.id !== targetWorkerId) return w;
        const workerStatus: AssessmentStatus =
          actionType === 'submit_approval' ? 'Verified' : actionType === 'save' ? w.assessmentStatus : 'Under Evaluation';
        return {
          ...w,
          assessmentStatus: workerStatus,
          recentActivities: [
            {
              id: `act-${Date.now()}`,
              title:
                actionType === 'request_evidence'
                  ? `Assessor requested additional evidence: ${evidenceRequestNote || 'Check assessment'}`
                  : actionType === 'submit_approval'
                  ? 'Practical evaluation submitted for final approval'
                  : 'Assessor updated your practical evaluation',
              timestamp: 'Just now',
              type: actionType === 'request_evidence' ? 'warning' : 'success',
            },
            ...w.recentActivities,
          ],
        };
      });

      const extraNotif: AppNotification[] =
        actionType === 'request_evidence' || actionType === 'submit_approval'
          ? [
              {
                id: `notif-${Date.now()}`,
                userId: targetWorkerId,
                title:
                  actionType === 'request_evidence'
                    ? 'Additional Evidence Requested'
                    : 'Practical Evaluation Submitted',
                message:
                  actionType === 'request_evidence'
                    ? evidenceRequestNote || 'Please upload clarifying work evidence.'
                    : 'Your assessor has submitted your practical evaluation report for final review.',
                timestamp: 'Just now',
                read: false,
                type: actionType === 'request_evidence' ? 'warning' : 'success',
                link: actionType === 'request_evidence' ? '/worker/evidence' : '/worker/report',
              },
            ]
          : [];

      const syncMeta = queueOrSave(
        prev,
        `EVALUATION_${actionType.toUpperCase()}`,
        'AssessmentRecord',
        `${targetWorkerName} (${assessmentId})`
      );

      return {
        ...prev,
        assessments: nextAssessments,
        workers: nextWorkers,
        notifications: [...extraNotif, ...prev.notifications],
        ...syncMeta,
      };
    });

    const msgMap = {
      save: 'Evaluation draft saved locally.',
      request_evidence: 'Evidence request notification sent to worker.',
      complete: 'Practical tasks marked complete.',
      submit_approval: 'Evaluation submitted for Administrator approval.',
    };
    addToast({ title: msgMap[actionType], variant: actionType === 'request_evidence' ? 'warning' : 'success' });
  };

  const toggleUserStatus = (role: 'worker' | 'assessor', id: string) => {
    setState((prev) => ({
      ...prev,
      workers:
        role === 'worker'
          ? prev.workers.map((w) =>
              w.id === id
                ? { ...w, account: { ...w.account, status: w.account.status === 'Active' ? 'Suspended' : 'Active' } }
                : w
            )
          : prev.workers,
      assessors:
        role === 'assessor'
          ? prev.assessors.map((a) =>
              a.id === id
                ? { ...a, account: { ...a.account, status: a.account.status === 'Active' ? 'Suspended' : 'Active' } }
                : a
            )
          : prev.assessors,
    }));
    addToast({ title: 'Account Status Updated', variant: 'info' });
  };

  const assignAssessorToWorker = (workerId: string, assessorId: string) => {
    const assessor = state.assessors.find((a) => a.id === assessorId);
    if (!assessor) return;
    setState((prev) => ({
      ...prev,
      workers: prev.workers.map((w) =>
        w.id === workerId
          ? {
              ...w,
              assignedAssessorId: assessorId,
              assessmentStatus: w.assessmentStatus === 'AI Mapping Completed' ? 'Assessment Scheduled' : w.assessmentStatus,
            }
          : w
      ),
      assessments: prev.assessments.map((asmt) =>
        asmt.workerId === workerId
          ? {
              ...asmt,
              assessorId,
              assessorName: assessor.account.fullName,
              status: asmt.status === 'AI Mapping Completed' ? 'Assessment Scheduled' : asmt.status,
            }
          : asmt
      ),
    }));
    addToast({
      title: 'Assessor Assigned',
      description: `Assigned ${assessor.account.fullName} to worker.`,
      variant: 'success',
    });
  };

  const addOrUpdateTrade = (trade: TradeInfo) => {
    setState((prev) => {
      const exists = prev.trades.some((t) => t.id === trade.id);
      return {
        ...prev,
        trades: exists ? prev.trades.map((t) => (t.id === trade.id ? trade : t)) : [...prev.trades, trade],
      };
    });
    addToast({ title: `Trade "${trade.name}" saved`, variant: 'success' });
  };

  const addQualificationPack = (qp: Omit<QualificationPack, 'id' | 'isDemoData'>) => {
    const newQp: QualificationPack = {
      ...qp,
      id: `qp-${Date.now()}`,
      isDemoData: true,
    };
    setState((prev) => ({
      ...prev,
      qualificationPacks: [newQp, ...prev.qualificationPacks],
    }));
    addToast({ title: `Demo Qualification Pack "${qp.demoCode}" added`, variant: 'success' });
  };

  const approveAssessmentReport = (assessmentId: string) => {
    setState((prev) => {
      let workerId = '';
      const today = new Date().toISOString().split('T')[0];
      const nextAssessments = prev.assessments.map((a) => {
        if (a.id !== assessmentId) return a;
        workerId = a.workerId;
        return {
          ...a,
          status: 'Verified' as AssessmentStatus,
          recommendationStatus: 'Approved (Recommendation Issued)' as const,
          approvedAt: new Date().toISOString(),
          history: [{ date: today, event: 'Certification recommendation approved by Admin', actor: 'Administrator' }, ...a.history],
        };
      });
      const nextWorkers = prev.workers.map((w) =>
        w.id === workerId
          ? {
              ...w,
              assessmentStatus: 'Verified' as AssessmentStatus,
              profileCompletion: 100,
              recentActivities: [
                {
                  id: `act-${Date.now()}`,
                  title: 'Administrator approved your RPL Certification Recommendation',
                  timestamp: 'Just now',
                  type: 'success' as const,
                },
                ...w.recentActivities,
              ],
            }
          : w
      );
      return {
        ...prev,
        assessments: nextAssessments,
        workers: nextWorkers,
        notifications: [
          {
            id: `notif-${Date.now()}`,
            userId: workerId,
            title: 'Certification Recommendation Approved',
            message: 'Your Competency Report now reflects Approved Certification Recommendation status.',
            timestamp: 'Just now',
            read: false,
            type: 'success',
            link: '/worker/report',
          },
          ...prev.notifications,
        ],
      };
    });
    addToast({ title: 'Report Approved & Recommendation Issued', variant: 'success' });
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = (userId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.userId === userId ? { ...n, read: true } : n)),
    }));
  };

  const updateCurrentUserProfile = (updates: Partial<UserAccount>) => {
    setState((prev) => {
      if (!prev.currentUser) return prev;
      const updatedUser = { ...prev.currentUser, ...updates };
      return {
        ...prev,
        currentUser: updatedUser,
        workers: prev.workers.map((w) =>
          w.id === updatedUser.id ? { ...w, account: { ...w.account, ...updates } } : w
        ),
        assessors: prev.assessors.map((a) =>
          a.id === updatedUser.id ? { ...a, account: { ...a.account, ...updates } } : a
        ),
      };
    });
    addToast({ title: 'Profile settings updated', variant: 'success' });
  };

  return (
    <AppContext.Provider
      value={{
        state,
        toasts,
        aiAssistantOpen,
        setAiAssistantOpen,
        addToast,
        dismissToast,
        login,
        register,
        logout,
        toggleOfflineMode,
        flushLocalSyncQueue,
        resetDemoData,
        getCurrentWorker,
        saveWorkerExperience,
        saveWorkerAiMapping,
        addWorkerEvidence,
        removeWorkerEvidence,
        attachEvidenceToTask,
        updateEvidenceVerification,
        saveAssessmentEvaluation,
        toggleUserStatus,
        assignAssessorToWorker,
        addOrUpdateTrade,
        addQualificationPack,
        approveAssessmentReport,
        markNotificationRead,
        markAllNotificationsRead,
        updateCurrentUserProfile,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
