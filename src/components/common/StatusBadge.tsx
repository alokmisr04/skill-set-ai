import React from 'react';
import { Badge } from '@/components/ui/badge';
import { AssessmentStatus, VerificationStatus } from '@/types';

export const AssessmentStatusBadge: React.FC<{ status: AssessmentStatus }> = ({ status }) => {
  const variantMap: Record<AssessmentStatus, 'default' | 'royal' | 'teal' | 'warning' | 'success'> = {
    'Not Started': 'default',
    'Profile Submitted': 'royal',
    'AI Mapping Completed': 'teal',
    'Assessment Scheduled': 'royal',
    'Under Evaluation': 'warning',
    Verified: 'success',
  };
  return <Badge variant={variantMap[status]}>{status}</Badge>;
};

export const VerificationStatusBadge: React.FC<{ status: VerificationStatus }> = ({ status }) => {
  const variantMap: Record<VerificationStatus, 'warning' | 'success' | 'danger'> = {
    'Pending Review': 'warning',
    Verified: 'success',
    'Needs Clarification': 'danger',
  };
  return <Badge variant={variantMap[status]}>{status}</Badge>;
};
