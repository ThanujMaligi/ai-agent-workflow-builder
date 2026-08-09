'use client';

import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  PauseCircle, 
  RefreshCw, 
  ShieldCheck, 
  UserCheck, 
  Zap,
  ShieldAlert,
  Terminal
} from 'lucide-react';
import { WorkflowRun, OrgRole } from '@/lib/types';

interface LiveExecutionViewerProps {
  currentRun: WorkflowRun | null;
  currentUserId: string;
  currentOrgId: string;
  currentRole: OrgRole;
  onApproveStep: (workflowRunId: string, stepRunId: string) => void;
}

export const LiveExecutionViewer: React.FC<LiveExecutionViewerProps> = ({
  currentRun,
  currentUserId,
  currentOrgId,
  currentRole,
  onApproveStep,
}) => {
  if (!currentRun) {
    return (
      <div className="dify-node p-8 text-center flex flex-col items-center justify-center min-h-[300px]">
        <Zap className="w-8 h-8 text-blue-500 mb-2" />
        <h3 className="text-sm font-bold text-slate-800">Dify Execution Stream</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-xs">
          Click "Run Canvas" or send an inbound Webhook to stream live node progress.
        </p>
      </div>
    );
  }

  const isPaused = currentRun.status === 'paused';
  const pausedStepRun = currentRun.step_runs.find(sr => sr.status === 'paused');
  const canApprove = currentRole === 'owner' || currentRole === 'editor';

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-600" /> Completed</span>;
      case 'running':
        return <span className="text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded flex items-center gap-1"><RefreshCw className="w-3 h-3 text-blue-600 animate-spin" /> Executing Node</span>;
      case 'paused':
        return <span className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded flex items-center gap-1"><PauseCircle className="w-3 h-3 text-amber-600" /> Paused (Approval Gate)</span>;
      case 'failed':
        return <span className="text-[11px] font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded flex items-center gap-1"><AlertCircle className="w-3 h-3 text-red-600" /> Failed</span>;
      default:
        return <span className="text-[11px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded flex items-center gap-1"><Clock className="w-3 h-3 text-slate-400" /> Pending</span>;
    }
  };

  return (
    <div className="dify-node p-5 flex flex-col max-h-[700px] overflow-hidden">
      {/* Stream Header */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              GraphQL Live Subscription
            </span>
            <span className="text-xs text-slate-500 font-mono">Run: {currentRun.id}</span>
          </div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
            <Terminal className="w-4 h-4 text-blue-600" />
            Execution Stream ({currentRun.workflow_name})
          </h3>
        </div>
        <div>{getStatusBadge(currentRun.status)}</div>
      </div>

      {/* Human Approval Gate Paused Banner */}
      {isPaused && pausedStepRun && (
        <div className="mb-4 p-4 rounded-xl bg-amber-50/90 border border-amber-300 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
              <PauseCircle className="w-4 h-4 text-amber-600" /> Human Executive Approval Gate Triggered
            </div>
            <p className="text-xs text-amber-800 mt-1">
              Pipeline paused at step <strong className="font-mono">{pausedStepRun.step_name}</strong>. Mid-execution governance requires Owner/Editor confirmation to proceed.
            </p>
          </div>

          {canApprove ? (
            <button
              onClick={() => onApproveStep(currentRun.id, pausedStepRun.id)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-sm transition-colors shrink-0"
            >
              <UserCheck className="w-3.5 h-3.5" /> Approve & Resume Pipeline
            </button>
          ) : (
            <div className="px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-1 shrink-0">
              <ShieldAlert className="w-3.5 h-3.5 text-red-600" /> Viewer Role (Approval Restricted)
            </div>
          )}
        </div>
      )}

      {/* Scrollable Node Runs Timeline */}
      <div className="space-y-2.5 overflow-y-auto pr-1 flex-1 max-h-[500px]">
        {currentRun.step_runs.map((sr, idx) => (
          <div key={sr.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-500">#{idx + 1}</span>
                <span className="text-xs font-bold text-slate-900">{sr.step_name}</span>
                {sr.step_type && (
                  <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-white text-slate-700 border border-slate-200">
                    {sr.step_type}
                  </span>
                )}
              </div>
              <div>{getStatusBadge(sr.status)}</div>
            </div>

            {sr.output && (
              <div className="mt-2 p-2.5 rounded-lg bg-white border border-slate-200 font-mono text-[11px] text-slate-800 overflow-x-auto shadow-2xs">
                <div className="text-[10px] text-blue-600 font-sans font-semibold mb-1">
                  JSON Response Payload:
                </div>
                <pre className="whitespace-pre-wrap">{JSON.stringify(sr.output, null, 2)}</pre>
              </div>
            )}

            {sr.approved_by && (
              <div className="mt-2 text-[11px] text-emerald-800 font-semibold flex items-center gap-1 bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Approved by <span className="font-mono">{sr.approved_by}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
