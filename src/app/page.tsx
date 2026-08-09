'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { OrgContextSwitcher } from '@/components/OrgContextSwitcher';
import { QuotaWidget } from '@/components/QuotaWidget';
import { WorkflowBuilder } from '@/components/WorkflowBuilder';
import { LiveExecutionViewer } from '@/components/LiveExecutionViewer';
import { ScenarioVerificationSuite } from '@/components/ScenarioVerificationSuite';
import { store, SEED_ORGS } from '@/lib/store';
import { Workflow, WorkflowRun, StepType } from '@/lib/types';
import { ShieldAlert, Plus, Sparkles, Layers, Cpu, CheckCircle2, ArrowRight } from 'lucide-react';

export default function Home() {
  // Current active user & organization context (Default: Rohan Sharma - Org A Owner)
  const [currentUserId, setCurrentUserId] = useState<string>('usr-rohan-owner');
  const [currentOrgId, setCurrentOrgId] = useState<string>('org-a-1111');

  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [selectedWfId, setSelectedWfId] = useState<string | null>(null);
  const [currentRun, setCurrentRun] = useState<WorkflowRun | null>(null);
  const [accessError, setAccessError] = useState<string | null>(null);
  const [showScenarioModal, setShowScenarioModal] = useState<boolean>(false);

  // Subscribe to store updates (simulating Hasura GraphQL subscriptions)
  useEffect(() => {
    const updateState = () => {
      try {
        setAccessError(null);
        const userWfs = store.getWorkflowsForOrg(currentUserId, currentOrgId);
        setWorkflows(userWfs);

        if (userWfs.length > 0) {
          const activeWfId = selectedWfId && userWfs.some(w => w.id === selectedWfId) ? selectedWfId : userWfs[0].id;
          setSelectedWfId(activeWfId);

          const runs = store.getRunsForWorkflow(currentUserId, currentOrgId, activeWfId);
          setCurrentRun(runs.length > 0 ? runs[0] : null);
        } else {
          setSelectedWfId(null);
          setCurrentRun(null);
        }
      } catch (err: any) {
        setAccessError(err.message || 'Security Alert: Access Denied');
        setWorkflows([]);
        setSelectedWfId(null);
        setCurrentRun(null);
      }
    };

    updateState();
    return store.subscribe(updateState);
  }, [currentUserId, currentOrgId, selectedWfId]);

  const currentRole = store.getMemberRole(currentUserId, currentOrgId) || 'viewer';
  const currentOrg = SEED_ORGS.find(o => o.id === currentOrgId) || SEED_ORGS[0];
  const activeWorkflow = workflows.find(w => w.id === selectedWfId);

  const handleSelectPersona = (userId: string, orgId: string) => {
    setCurrentUserId(userId);
    setCurrentOrgId(orgId);
  };

  const handleAddStep = (stepName: string, type: StepType, config: Record<string, any>) => {
    if (!selectedWfId) return;
    try {
      store.addStepToWorkflow(currentUserId, currentOrgId, selectedWfId, stepName, type, config);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleTriggerRun = async (triggeredBy: string) => {
    if (!selectedWfId) return;
    try {
      await store.triggerWorkflowRun(currentUserId, currentOrgId, selectedWfId, triggeredBy);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleApproveStep = async (workflowRunId: string, stepRunId: string) => {
    try {
      await store.approveStep(currentUserId, currentOrgId, workflowRunId, stepRunId);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleCreateNewWorkflow = () => {
    try {
      const newWf = store.createWorkflow(
        currentUserId, 
        currentOrgId, 
        `Workflow #${workflows.length + 1}`,
        'AI agent automated workflow'
      );
      setSelectedWfId(newWf.id);
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 font-sans relative overflow-x-hidden">
      <Header
        currentUserId={currentUserId}
        currentOrgId={currentOrgId}
        onOpenTestScenario={() => setShowScenarioModal(true)}
      />

      {/* Building Graphic: Right Aligned, Vertical Span */}
      <div className="absolute right-0 top-12 bottom-0 w-1/2 md:w-5/12 pointer-events-none flex justify-end items-start z-0 opacity-85 md:opacity-100">
        <img
          src="/building.png"
          alt="Dify Architectural Structure"
          className="h-[580px] md:h-[720px] lg:h-[800px] object-contain object-top filter drop-shadow-sm"
        />
      </div>

      <main className="max-w-7xl mx-auto px-4 md:px-6 space-y-8 relative z-10">
        {/* Full Dify Hero Section */}
        <section className="pt-4 pb-4">
          <div className="max-w-xl md:max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50/90 backdrop-blur-xs border border-blue-200 text-blue-700 text-xs font-semibold shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Dify-Style Agentic Pipeline Studio</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-950 tracking-tight leading-[1.06]">
              The Platform for<br />
              <span className="text-blue-600 underline decoration-blue-600 decoration-4 underline-offset-8">
                Production-Ready
              </span><br />
              Agentic Workflows.
            </h1>

            <p className="text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-xl">
              Build Agentic workflows, RAG pipelines, with rich AI model and tool support on one collaborative workspace. Deploy on cloud, VPC, or self-hosted, so teams move from prototype to production without rebuilding the stack.
            </p>

            {/* Feature Pills */}
            <div className="flex flex-wrap gap-2.5 pt-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 bg-white/80 backdrop-blur-md border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs">
                <Cpu className="w-3.5 h-3.5 text-blue-600" /> Gemini 2.5 Flash LLM
              </div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 bg-white/80 backdrop-blur-md border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs">
                <Layers className="w-3.5 h-3.5 text-blue-600" /> Hasura 2-Layer RBAC
              </div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 bg-white/80 backdrop-blur-md border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Human Approval Gate
              </div>
            </div>
          </div>
        </section>

        {/* Workspace Tenant & Persona Switcher (Translucent Glass card) */}
        <OrgContextSwitcher
          currentUserId={currentUserId}
          currentOrgId={currentOrgId}
          onSelectPersona={handleSelectPersona}
        />

        {/* Quota Widget */}
        <QuotaWidget organization={currentOrg} />

        {/* Layer 1 Security Alert */}
        {accessError ? (
          <div className="dify-node p-6 text-center shadow-xs bg-red-50/90 border-red-300">
            <ShieldAlert className="w-8 h-8 text-red-600 mx-auto mb-2" />
            <h3 className="text-base font-bold text-red-900">
              LAYER 1 SECURITY: CROSS-TENANT ACCESS DENIED
            </h3>
            <p className="text-xs text-red-700 mt-1 font-mono">{accessError}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Workflow Builder */}
            <div className="space-y-4">
              <div className="dify-node p-2.5 flex items-center justify-between gap-2 overflow-x-auto">
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {workflows.map((wf) => (
                    <button
                      key={wf.id}
                      onClick={() => setSelectedWfId(wf.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                        selectedWfId === wf.id
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-slate-100/80 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {wf.name}
                    </button>
                  ))}
                </div>

                {(currentRole === 'owner' || currentRole === 'editor') && (
                  <button
                    onClick={handleCreateNewWorkflow}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 shrink-0"
                    title="Create Workflow"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                )}
              </div>

              {activeWorkflow ? (
                <WorkflowBuilder
                  workflow={activeWorkflow}
                  currentRole={currentRole}
                  onAddStep={handleAddStep}
                  onTriggerRun={handleTriggerRun}
                  isExecuting={currentRun?.status === 'running'}
                />
              ) : (
                <div className="dify-node p-8 text-center text-xs text-slate-500">
                  No workflows found for this organization.
                </div>
              )}
            </div>

            {/* Right: Live Stream Viewer */}
            <div>
              <LiveExecutionViewer
                currentRun={currentRun}
                currentUserId={currentUserId}
                currentOrgId={currentOrgId}
                currentRole={currentRole}
                onApproveStep={handleApproveStep}
              />
            </div>
          </div>
        )}
      </main>

      {/* Scenario Verification Suite */}
      <ScenarioVerificationSuite
        isOpen={showScenarioModal}
        onClose={() => setShowScenarioModal(false)}
        onSelectPersona={handleSelectPersona}
      />
    </div>
  );
}
