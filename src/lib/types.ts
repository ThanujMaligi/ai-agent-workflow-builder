export type OrgRole = 'owner' | 'editor' | 'viewer';

export type StepType = 
  | 'llm_call'
  | 'http_request'
  | 'db_write'
  | 'notify'
  | 'conditional_branch'
  | 'approval_gate';

export type TriggerType = 
  | 'manual'
  | 'webhook'
  | 'scheduled'
  | 'database_event';

export type RunStatus = 
  | 'pending'
  | 'running'
  | 'paused'
  | 'completed'
  | 'failed';

export interface Organization {
  id: string;
  name: string;
  quota_limit: number;
  quota_used: number;
  created_at: string;
}

export interface OrgMember {
  id: string;
  user_id: string;
  org_id: string;
  role: OrgRole;
  user_name: string;
  user_email: string;
}

export interface WorkflowStep {
  id: string;
  workflow_id: string;
  step_order: number;
  name: string;
  type: StepType;
  config: Record<string, any>;
}

export interface WorkflowTrigger {
  id: string;
  workflow_id: string;
  type: TriggerType;
  config: Record<string, any>;
}

export interface Workflow {
  id: string;
  org_id: string;
  name: string;
  description: string;
  created_by: string;
  is_active: boolean;
  steps: WorkflowStep[];
  triggers: WorkflowTrigger[];
  created_at: string;
}

export interface StepRun {
  id: string;
  workflow_run_id: string;
  step_id: string;
  step_name?: string;
  step_type?: StepType;
  status: RunStatus;
  input?: Record<string, any>;
  output?: Record<string, any>;
  error?: string;
  attempt_count: number;
  approved_by?: string;
  approved_at?: string;
  created_at: string;
  updated_at: string;
}

export interface WorkflowRun {
  id: string;
  workflow_id: string;
  workflow_name?: string;
  triggered_by: string;
  status: RunStatus;
  step_runs: StepRun[];
  started_at: string;
  finished_at?: string;
}
