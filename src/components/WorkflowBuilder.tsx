'use client';

import React, { useState } from 'react';
import { 
  Play, 
  Plus, 
  Bot, 
  Globe, 
  Database, 
  Bell, 
  GitBranch, 
  ShieldAlert, 
  Webhook, 
  Lock,
  Layers,
  ArrowDown
} from 'lucide-react';
import { Workflow, StepType, OrgRole } from '@/lib/types';

interface WorkflowBuilderProps {
  workflow: Workflow;
  currentRole: OrgRole;
  onAddStep: (stepName: string, type: StepType, config: Record<string, any>) => void;
  onTriggerRun: (triggeredBy: string) => void;
  isExecuting: boolean;
}

export const WorkflowBuilder: React.FC<WorkflowBuilderProps> = ({
  workflow,
  currentRole,
  onAddStep,
  onTriggerRun,
  isExecuting
}) => {
  const [showAddStep, setShowAddStep] = useState(false);
  const [newStepName, setNewStepName] = useState('');
  const [newStepType, setNewStepType] = useState<StepType>('llm_call');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canTrigger = currentRole === 'owner' || currentRole === 'editor';
  const canEdit = currentRole === 'owner' || currentRole === 'editor';

  const handleCreateStep = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Layer 2 Step-Level Gating Check
    if ((newStepType === 'db_write' || newStepType === 'notify') && currentRole !== 'owner') {
      setErrorMsg(`Layer 2 Enforcement: Adding '${newStepType}' step requires 'owner' role. Current role: '${currentRole}'.`);
      return;
    }

    if (!newStepName.trim()) {
      setErrorMsg('Please enter a step name.');
      return;
    }

    onAddStep(newStepName.trim(), newStepType, {
      prompt: newStepType === 'llm_call' ? 'Analyze request' : undefined,
      url: newStepType === 'http_request' ? 'https://jsonplaceholder.typicode.com/users/1' : undefined
    });

    setNewStepName('');
    setShowAddStep(false);
  };

  const getStepBadge = (type: StepType) => {
    switch (type) {
      case 'llm_call':
        return (
          <div className="flex items-center gap-1 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
            <Bot className="w-3.5 h-3.5 text-blue-600" /> LLM Node
          </div>
        );
      case 'http_request':
        return (
          <div className="flex items-center gap-1 text-xs font-semibold text-cyan-700 bg-cyan-50 border border-cyan-200 px-2 py-0.5 rounded">
            <Globe className="w-3.5 h-3.5 text-cyan-600" /> HTTP Fetch
          </div>
        );
      case 'db_write':
        return (
          <div className="flex items-center gap-1 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
            <Database className="w-3.5 h-3.5 text-amber-600" /> DB Write
          </div>
        );
      case 'notify':
        return (
          <div className="flex items-center gap-1 text-xs font-semibold text-pink-700 bg-pink-50 border border-pink-200 px-2 py-0.5 rounded">
            <Bell className="w-3.5 h-3.5 text-pink-600" /> Notify Alert
          </div>
        );
      case 'conditional_branch':
        return (
          <div className="flex items-center gap-1 text-xs font-semibold text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded">
            <GitBranch className="w-3.5 h-3.5 text-purple-600" /> If/Else Branch
          </div>
        );
      case 'approval_gate':
        return (
          <div className="flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
            <ShieldAlert className="w-3.5 h-3.5 text-emerald-600" /> Approval Gate
          </div>
        );
    }
  };

  return (
    <div className="dify-node p-5 flex flex-col max-h-[700px] overflow-hidden">
      {/* Workflow Canvas Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 pb-3 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-xs font-mono border border-slate-200">
              ID: {workflow.id}
            </span>
            <span className="text-xs text-slate-500">• {workflow.steps.length} Workflow Nodes</span>
          </div>
          <h2 className="text-base font-bold text-slate-900">{workflow.name}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{workflow.description}</p>
        </div>

        {canTrigger ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onTriggerRun('Manual Run')}
              disabled={isExecuting}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-xs shadow-sm transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>{isExecuting ? 'Running...' : 'Run Canvas'}</span>
            </button>

            <button
              onClick={() => {
                fetch('/api/triggers/webhook?wf=' + workflow.id)
                  .then(res => res.json())
                  .then(() => onTriggerRun('Inbound Webhook Trigger'));
              }}
              disabled={isExecuting}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-semibold text-xs transition-colors"
            >
              <Webhook className="w-3.5 h-3.5 text-blue-600" />
              <span>Webhook</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-500">
            <Lock className="w-3.5 h-3.5 text-amber-600" />
            <span>Viewer Role (Read-Only)</span>
          </div>
        )}
      </div>

      {/* Dify Node Stream Canvas */}
      <div className="space-y-2 overflow-y-auto pr-1 flex-1 max-h-[480px]">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-blue-600" /> Dify Pipeline Nodes
          </h3>
        </div>

        {workflow.steps.map((step, idx) => (
          <React.Fragment key={step.id}>
            {idx > 0 && (
              <div className="flex justify-center my-1">
                <ArrowDown className="w-3.5 h-3.5 text-blue-500 stroke-[2.5]" />
              </div>
            )}
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs hover:border-blue-400 transition-all flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center font-mono font-bold text-xs text-slate-700 shrink-0">
                  #{step.step_order}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {getStepBadge(step.type)}
                    <span className="text-xs font-bold text-slate-900">{step.name}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono bg-slate-50 p-1.5 rounded border border-slate-200">
                    {step.type === 'llm_call' && `Model: gemini-1.5-flash • Prompt: "${step.config.prompt || 'Evaluate urgency'}"`}
                    {step.type === 'http_request' && `Method: GET • Endpoint: ${step.config.url}`}
                    {step.type === 'conditional_branch' && `Condition: sentiment == 'positive' -> High Priority Route`}
                    {step.type === 'approval_gate' && `Pauses execution for Owner/Editor confirmation`}
                    {step.type === 'notify' && `Channel: ${step.config.channel}`}
                  </div>
                </div>
              </div>

              {(step.type === 'db_write' || step.type === 'notify') && (
                <span className="text-[10px] text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded font-semibold shrink-0">
                  Owner Only
                </span>
              )}
            </div>
          </React.Fragment>
        ))}
      </div>

      {/* Add Step Node Form */}
      {canEdit && (
        <div className="mt-auto pt-3 border-t border-slate-200">
          {!showAddStep ? (
            <button
              onClick={() => setShowAddStep(true)}
              className="w-full py-2 rounded-lg border border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-blue-600" /> Add Step Node
            </button>
          ) : (
            <form onSubmit={handleCreateStep} className="p-3.5 rounded-lg bg-slate-50 border border-slate-300 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span>Configure Step Node</span>
                <button type="button" onClick={() => setShowAddStep(false)} className="text-slate-500 hover:text-slate-900">Cancel</button>
              </div>

              {errorMsg && (
                <div className="p-1.5 rounded bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newStepName}
                  onChange={(e) => setNewStepName(e.target.value)}
                  placeholder="Step Node Name"
                  className="bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                />

                <select
                  value={newStepType}
                  onChange={(e) => setNewStepType(e.target.value as StepType)}
                  className="bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                >
                  <option value="llm_call">LLM Call (Gemini AI)</option>
                  <option value="http_request">HTTP Request</option>
                  <option value="conditional_branch">Conditional Branch</option>
                  <option value="approval_gate">Approval Gate</option>
                  <option value="db_write">Database Write (Owner Only)</option>
                  <option value="notify">Notify Alert (Owner Only)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-colors"
              >
                Save Node to Canvas
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
