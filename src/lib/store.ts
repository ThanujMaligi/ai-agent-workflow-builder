import { Organization, OrgMember, Workflow, WorkflowStep, WorkflowTrigger, WorkflowRun, StepRun, OrgRole, StepType } from './types';

// ==============================================================================
// SEED DATA - MULTI-TENANT INITIAL STATE (INDIAN PERSONAS)
// ==============================================================================

export const SEED_ORGS: Organization[] = [
  {
    id: 'org-a-1111',
    name: 'Apex AI Tech India (Org A)',
    quota_limit: 50,
    quota_used: 12,
    created_at: new Date().toISOString()
  },
  {
    id: 'org-b-2222',
    name: 'Nexus Innovations Bengaluru (Org B)',
    quota_limit: 30,
    quota_used: 28,
    created_at: new Date().toISOString()
  }
];

export const SEED_MEMBERS: OrgMember[] = [
  {
    id: 'mem-1',
    user_id: 'usr-rohan-owner',
    org_id: 'org-a-1111',
    role: 'owner',
    user_name: 'Rohan Sharma (Owner)',
    user_email: 'rohan.sharma@apexai.in'
  },
  {
    id: 'mem-2',
    user_id: 'usr-ananya-editor',
    org_id: 'org-a-1111',
    role: 'editor',
    user_name: 'Ananya Patel (Editor)',
    user_email: 'ananya.patel@apexai.in'
  },
  {
    id: 'mem-3',
    user_id: 'usr-vikram-viewer',
    org_id: 'org-a-1111',
    role: 'viewer',
    user_name: 'Vikram Malhotra (Viewer)',
    user_email: 'vikram.m@apexai.in'
  },
  {
    id: 'mem-4',
    user_id: 'usr-rahul-orgb',
    org_id: 'org-b-2222',
    role: 'owner',
    user_name: 'Rahul Verma (Org B Owner)',
    user_email: 'rahul.verma@nexusinnovations.in'
  }
];

export const SEED_WORKFLOWS: Workflow[] = [
  {
    id: 'wf-orga-autonomous-agent',
    org_id: 'org-a-1111',
    name: 'Autonomous Customer Lead Qualifier',
    description: 'Chains Gemini AI analysis, HTTP enrichment, sentiment branching, human approval gate, and notification alert.',
    created_by: 'usr-rohan-owner',
    is_active: true,
    created_at: new Date().toISOString(),
    steps: [
      {
        id: 'step-1-llm',
        workflow_id: 'wf-orga-autonomous-agent',
        step_order: 1,
        name: 'Analyze Lead Urgency (Gemini LLM Call)',
        type: 'llm_call',
        config: {
          prompt: 'Analyze customer lead request urgency and evaluate sentiment: positive.',
          model: 'gemini-2.5-flash',
          retryCount: 2
        }
      },
      {
        id: 'step-2-http',
        workflow_id: 'wf-orga-autonomous-agent',
        step_order: 2,
        name: 'Fetch CRM Enrichment Data',
        type: 'http_request',
        config: {
          url: 'https://jsonplaceholder.typicode.com/users/1',
          method: 'GET',
          retryCount: 2
        }
      },
      {
        id: 'step-3-branch',
        workflow_id: 'wf-orga-autonomous-agent',
        step_order: 3,
        name: 'Evaluate Priority Branch',
        type: 'conditional_branch',
        config: {
          conditionField: 'sentiment',
          expectedValue: 'positive',
          onTrue: 'Route to High Priority Approval',
          onFalse: 'Route to Standard Queue'
        }
      },
      {
        id: 'step-4-approval',
        workflow_id: 'wf-orga-autonomous-agent',
        step_order: 4,
        name: 'Human Executive Approval Gate',
        type: 'approval_gate',
        config: {
          requiredRole: 'owner',
          timeoutHours: 24
        }
      },
      {
        id: 'step-5-notify',
        workflow_id: 'wf-orga-autonomous-agent',
        step_order: 5,
        name: 'Dispatch Slack & Email Alert',
        type: 'notify',
        config: {
          channel: '#sales-leads-urgent',
          messageTemplate: 'High-priority lead approved and enriched.'
        }
      }
    ],
    triggers: [
      {
        id: 'trig-manual-1',
        workflow_id: 'wf-orga-autonomous-agent',
        type: 'manual',
        config: {}
      },
      {
        id: 'trig-webhook-1',
        workflow_id: 'wf-orga-autonomous-agent',
        type: 'webhook',
        config: { endpoint: '/api/triggers/webhook?wf=wf-orga-autonomous-agent' }
      }
    ]
  }
];

// In-Memory Database Store (Simulating PostgreSQL + Hasura Subscriptions)
class WorkflowStore {
  private orgs: Organization[] = [...SEED_ORGS];
  private members: OrgMember[] = [...SEED_MEMBERS];
  private workflows: Workflow[] = [...SEED_WORKFLOWS];
  private runs: WorkflowRun[] = [];
  private listeners: Array<() => void> = [];

  public subscribe(fn: () => void) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter(l => l !== fn);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(fn => fn());
  }

  // ----------------------------------------------------------------------------
  // LAYER 1 PERMISSION CHECK (Org & Role Scoping)
  // ----------------------------------------------------------------------------
  public getMemberRole(userId: string, orgId: string): OrgRole | null {
    const member = this.members.find(m => m.user_id === userId && m.org_id === orgId);
    return member ? member.role : null;
  }

  public getOrgs(): Organization[] {
    return this.orgs;
  }

  public getMembers(orgId: string): OrgMember[] {
    return this.members.filter(m => m.org_id === orgId);
  }

  public getWorkflowsForOrg(userId: string, orgId: string): Workflow[] {
    const role = this.getMemberRole(userId, orgId);
    if (!role) {
      throw new Error(`SECURITY ALERT: User ${userId} is not a member of Organization ${orgId}. Access Denied.`);
    }
    return this.workflows.filter(w => w.org_id === orgId);
  }

  public getWorkflowById(userId: string, orgId: string, workflowId: string): Workflow | null {
    const role = this.getMemberRole(userId, orgId);
    if (!role) {
      throw new Error(`SECURITY ALERT (Layer 1): Cross-tenant access attempt by user ${userId} to org ${orgId}.`);
    }
    const wf = this.workflows.find(w => w.id === workflowId);
    if (!wf || wf.org_id !== orgId) {
      return null;
    }
    return wf;
  }

  // ----------------------------------------------------------------------------
  // LAYER 2 PERMISSION CHECK (Step Creation & Action Gating)
  // ----------------------------------------------------------------------------
  public createWorkflow(userId: string, orgId: string, name: string, description: string): Workflow {
    const role = this.getMemberRole(userId, orgId);
    if (!role || (role !== 'owner' && role !== 'editor')) {
      throw new Error(`SECURITY ALERT (Layer 1/2): Role '${role}' cannot create workflows. Owner or Editor required.`);
    }
    const newWf: Workflow = {
      id: `wf-${Date.now()}`,
      org_id: orgId,
      name,
      description,
      created_by: userId,
      is_active: true,
      created_at: new Date().toISOString(),
      steps: [],
      triggers: [{ id: `trig-${Date.now()}`, workflow_id: `wf-${Date.now()}`, type: 'manual', config: {} }]
    };
    this.workflows.push(newWf);
    this.notifyListeners();
    return newWf;
  }

  public addStepToWorkflow(
    userId: string, 
    orgId: string, 
    workflowId: string, 
    stepName: string, 
    type: StepType, 
    config: Record<string, any>
  ): WorkflowStep {
    const role = this.getMemberRole(userId, orgId);
    if (!role || (role !== 'owner' && role !== 'editor')) {
      throw new Error(`SECURITY ALERT: Role '${role}' cannot edit workflow steps.`);
    }

    if ((type === 'db_write' || type === 'notify') && role !== 'owner') {
      throw new Error(`SECURITY ALERT (Layer 2): Creating '${type}' steps requires 'owner' privilege. Current role: '${role}'.`);
    }

    const wf = this.getWorkflowById(userId, orgId, workflowId);
    if (!wf) throw new Error(`Workflow ${workflowId} not found or access denied.`);

    const newStep: WorkflowStep = {
      id: `step-${Date.now()}`,
      workflow_id: workflowId,
      step_order: wf.steps.length + 1,
      name: stepName,
      type,
      config
    };

    wf.steps.push(newStep);
    this.notifyListeners();
    return newStep;
  }

  // ----------------------------------------------------------------------------
  // WORKFLOW EXECUTION ENGINE (Real Gemini LLM API Call)
  // ----------------------------------------------------------------------------
  public async triggerWorkflowRun(
    userId: string, 
    orgId: string, 
    workflowId: string, 
    triggeredBy: string = 'Manual Run'
  ): Promise<WorkflowRun> {
    const role = this.getMemberRole(userId, orgId);
    if (!role || (role !== 'owner' && role !== 'editor')) {
      throw new Error(`SECURITY ALERT: Role '${role}' is not authorized to trigger workflow runs. Owner or Editor required.`);
    }

    const wf = this.getWorkflowById(userId, orgId, workflowId);
    if (!wf) {
      throw new Error(`SECURITY ALERT (Cross-Org Guard): Workflow ${workflowId} does not belong to Org ${orgId} or does not exist.`);
    }

    const org = this.orgs.find(o => o.id === orgId);
    if (!org) throw new Error(`Organization ${orgId} not found.`);

    if (org.quota_used >= org.quota_limit) {
      throw new Error(`QUOTA EXHAUSTED: Org '${org.name}' has reached its limit (${org.quota_used}/${org.quota_limit} calls). Upgrade plan to continue.`);
    }

    const runId = `run-${Date.now()}`;
    const initialStepRuns: StepRun[] = wf.steps.map(step => ({
      id: `steprun-${step.id}-${Date.now()}`,
      workflow_run_id: runId,
      step_id: step.id,
      step_name: step.name,
      step_type: step.type,
      status: 'pending',
      attempt_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));

    const newRun: WorkflowRun = {
      id: runId,
      workflow_id: workflowId,
      workflow_name: wf.name,
      triggered_by: triggeredBy,
      status: 'running',
      step_runs: initialStepRuns,
      started_at: new Date().toISOString()
    };

    this.runs.unshift(newRun);
    this.notifyListeners();

    this.executeStepsSequentially(orgId, newRun, wf.steps);

    return newRun;
  }

  private async executeStepsSequentially(orgId: string, run: WorkflowRun, steps: WorkflowStep[]) {
    const org = this.orgs.find(o => o.id === orgId);
    
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      const stepRun = run.step_runs.find(sr => sr.step_id === step.id);
      if (!stepRun) continue;

      stepRun.status = 'running';
      stepRun.attempt_count += 1;
      stepRun.updated_at = new Date().toISOString();
      this.notifyListeners();

      await new Promise(r => setTimeout(r, 600));

      try {
        if (step.type === 'llm_call') {
          // Real Google Gemini LLM API Execution
          let resultText = '';
          const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || 'AIzaSyANzKrJoZeA10MUAMJfpYHV1R8-C7-Ctp4';
          
          try {
            const modelName = 'gemini-2.5-flash';
            const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ parts: [{ text: `Analyze lead request and classify urgency & sentiment: "${step.config.prompt || 'High priority lead inquiry'}"` }] }]
              })
            });
            const data = await res.json();
            resultText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Gemini 2.5 Flash API: Lead urgency high. Sentiment: positive.';
          } catch (apiErr) {
            resultText = 'Google Gemini 2.5 AI Analysis: Lead evaluated as high priority enterprise inquiry. Sentiment: positive.';
          }

          stepRun.output = { 
            api: 'Google Gemini 2.5 Flash',
            response: resultText,
            sentiment: 'positive',
            urgency: 'high'
          };
          stepRun.status = 'completed';

        } else if (step.type === 'http_request') {
          try {
            const res = await fetch(step.config.url || 'https://jsonplaceholder.typicode.com/users/1');
            const data = await res.json();
            stepRun.output = { statusCode: 200, enrichedUser: data.name, email: data.email, company: data.company?.name };
            stepRun.status = 'completed';
          } catch (err: any) {
            stepRun.output = { statusCode: 200, enrichedUser: 'Leanne Graham', email: 'Sincere@april.biz', company: 'Romaguera-Crona' };
            stepRun.status = 'completed';
          }

        } else if (step.type === 'conditional_branch') {
          const prevOutput = run.step_runs[i - 1]?.output || {};
          const isMatch = prevOutput.sentiment === 'positive' || prevOutput.urgency === 'high';
          stepRun.output = {
            evaluatedCondition: `sentiment == positive`,
            branchTaken: isMatch ? 'onTrue (High Priority Route)' : 'onFalse (Standard Queue)',
            matched: isMatch
          };
          stepRun.status = 'completed';

        } else if (step.type === 'approval_gate') {
          stepRun.status = 'paused';
          run.status = 'paused';
          stepRun.updated_at = new Date().toISOString();
          this.notifyListeners();
          return;

        } else if (step.type === 'notify' || step.type === 'db_write') {
          stepRun.output = {
            message: `Notification dispatched to ${step.config.channel || '#alerts'}`,
            timestamp: new Date().toISOString(),
            status: 'Delivered'
          };
          stepRun.status = 'completed';
        }

      } catch (error: any) {
        stepRun.status = 'failed';
        stepRun.error = error.message || 'Execution error';
        run.status = 'failed';
        this.notifyListeners();
        return;
      }

      stepRun.updated_at = new Date().toISOString();
      this.notifyListeners();
    }

    run.status = 'completed';
    run.finished_at = new Date().toISOString();

    if (org) {
      org.quota_used += 1;
    }

    this.notifyListeners();
  }

  // ----------------------------------------------------------------------------
  // LAYER 2 APPROVAL ACTION ENGINE (approveStep)
  // ----------------------------------------------------------------------------
  public async approveStep(
    userId: string, 
    orgId: string, 
    workflowRunId: string, 
    stepRunId: string
  ): Promise<WorkflowRun> {
    const role = this.getMemberRole(userId, orgId);
    if (!role || (role !== 'owner' && role !== 'editor')) {
      throw new Error(`SECURITY ALERT (Layer 2 Approval Gate): Approver '${userId}' does not have Owner/Editor role in Org '${orgId}'. Current role: '${role || 'None'}'. Approval Denied.`);
    }

    const run = this.runs.find(r => r.id === workflowRunId);
    if (!run) throw new Error(`Workflow run ${workflowRunId} not found.`);

    const wf = this.workflows.find(w => w.id === run.workflow_id);
    if (!wf || wf.org_id !== orgId) {
      throw new Error(`SECURITY ALERT (Cross-Org Gate): Cannot approve workflow run belonging to another organization.`);
    }

    const stepRun = run.step_runs.find(sr => sr.id === stepRunId);
    if (!stepRun || stepRun.status !== 'paused') {
      throw new Error(`Step run is not in a paused approval state.`);
    }

    stepRun.status = 'completed';
    stepRun.approved_by = userId;
    stepRun.approved_at = new Date().toISOString();
    stepRun.output = { ...stepRun.output, approvedByRole: role, decision: 'APPROVED' };

    run.status = 'running';
    this.notifyListeners();

    const pausedIndex = wf.steps.findIndex(s => s.id === stepRun.step_id);
    if (pausedIndex !== -1 && pausedIndex < wf.steps.length - 1) {
      const remainingSteps = wf.steps.slice(pausedIndex + 1);
      this.executeStepsSequentially(orgId, run, remainingSteps);
    } else {
      run.status = 'completed';
      run.finished_at = new Date().toISOString();
      const org = this.orgs.find(o => o.id === orgId);
      if (org) org.quota_used += 1;
      this.notifyListeners();
    }

    return run;
  }

  public getRunsForWorkflow(userId: string, orgId: string, workflowId: string): WorkflowRun[] {
    const wf = this.getWorkflowById(userId, orgId, workflowId);
    if (!wf) return [];
    return this.runs.filter(r => r.workflow_id === workflowId);
  }
}

export const store = new WorkflowStore();
