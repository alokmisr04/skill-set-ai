import { UserAccount, UserRole } from '@/types';
import { MOCK_WORKERS } from '@/data/mockWorkers';
import { MOCK_ASSESSORS } from '@/data/mockAssessors';

export interface DemoCredential {
  role: UserRole;
  label: string;
  email: string;
  password: string;
  name: string;
  note: string;
}

export const DEMO_CREDENTIALS: DemoCredential[] = [
  {
    role: 'worker',
    label: 'Worker / Candidate',
    email: 'ramesh.kumar@skillset.demo',
    password: 'Worker@123',
    name: 'Ramesh Kumar (Electrician, 10 yrs)',
    note: 'Full worker journey: Experience, AI Mapping, Evidence, Assessment & Report',
  },
  {
    role: 'assessor',
    label: 'Assessor / Evaluator',
    email: 'anita.sharma@skillset.demo',
    password: 'Assessor@123',
    name: 'Anita Sharma (Lead Assessor)',
    note: 'Evaluate assigned candidates, verify evidence, override AI suggestions',
  },
  {
    role: 'admin',
    label: 'Administrator (Restricted)',
    email: 'admin@skillset.demo',
    password: 'Admin@123',
    name: 'RPL Programme Administrator',
    note: 'Manage workers, assessors, trades, qualification packs & approve reports',
  },
];

export const ADMIN_ACCOUNT: UserAccount = {
  id: 'admin-01',
  fullName: 'Dr. Arvind Kulkarni (RPL Admin)',
  email: 'admin@skillset.demo',
  mobile: '+91 11 2345 6789',
  role: 'admin',
  state: 'Delhi NCR',
  district: 'New Delhi',
  preferredLanguage: 'English',
  status: 'Active',
  createdAt: '2025-08-01',
  avatarInitials: 'AK',
};

const PASSWORDS: Record<string, string> = {
  'ramesh.kumar@skillset.demo': 'Worker@123',
  'suresh.yadav@skillset.demo': 'Worker@123',
  'lakshmi.devi@skillset.demo': 'Worker@123',
  'arjun.verma@skillset.demo': 'Worker@123',
  'manoj.tiwari@skillset.demo': 'Worker@123',
  'anita.sharma@skillset.demo': 'Assessor@123',
  'vikram.deshmukh@skillset.demo': 'Assessor@123',
  'meenakshi.s@skillset.demo': 'Assessor@123',
  'admin@skillset.demo': 'Admin@123',
};

export function authenticateUser(
  email: string,
  password: string,
  registeredUsers: UserAccount[]
): { ok: true; user: UserAccount } | { ok: false; error: string } {
  const normalizedEmail = email.trim().toLowerCase();

  if (normalizedEmail === ADMIN_ACCOUNT.email) {
    if (password === PASSWORDS[ADMIN_ACCOUNT.email]) {
      return { ok: true, user: ADMIN_ACCOUNT };
    }
    return { ok: false, error: 'Invalid administrator credentials. Use documented demo credentials.' };
  }

  // Check registered custom users first
  const custom = registeredUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (custom) {
    if (custom.status === 'Suspended') {
      return { ok: false, error: 'Account is currently suspended by Administrator.' };
    }
    if (!custom.password || custom.password === password) {
      return { ok: true, user: custom };
    }
    return { ok: false, error: 'Incorrect password for this account.' };
  }

  const allMockAccounts: UserAccount[] = [
    ...MOCK_WORKERS.map((w) => w.account),
    ...MOCK_ASSESSORS.map((a) => a.account),
  ];

  const found = allMockAccounts.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!found) {
    return { ok: false, error: 'No account found with that email address. Try a demo account or register.' };
  }

  const expectedPass = PASSWORDS[normalizedEmail];
  if (expectedPass && password !== expectedPass) {
    return { ok: false, error: 'Incorrect password. Check the demo credentials panel for help.' };
  }

  return { ok: true, user: found };
}

export function getDefaultRouteForRole(role: UserRole): string {
  switch (role) {
    case 'worker':
      return '/worker/dashboard';
    case 'assessor':
      return '/assessor/dashboard';
    case 'admin':
      return '/admin/dashboard';
  }
}
