import { RuntimeConfig } from '../runtimes/types';

export enum AutonomyLevel {
  L1_SUGGEST = 1,
  L2_APPROVE = 2,
  L3_NOTIFY = 3,
  L4_SCHEDULED = 4,
  L5_OMNI_CHANNEL = 5,
  L6_COORDINATED = 6,
  L7_SELF_IMPROVING = 7,
}

export interface EmployeePermissions {
  allowedTools: string[];
  hardGatedTools: string[];
  maxSpendPerAction?: number;
}

export interface EmployeeEntity {
  id: string;
  name: string;
  role: string;
  persona: string;
  autonomyLevel: AutonomyLevel;
  runtimeConfig: RuntimeConfig;
  permissions: EmployeePermissions;
  budgetLimit?: number;
}
