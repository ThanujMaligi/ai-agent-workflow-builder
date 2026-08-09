'use client';

import React from 'react';
import { Cpu, ShieldCheck, Play, Sparkles, CheckCircle2 } from 'lucide-react';
import { SEED_MEMBERS, SEED_ORGS } from '@/lib/store';

interface HeaderProps {
  currentUserId: string;
  currentOrgId: string;
  onOpenTestScenario: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentUserId, currentOrgId, onOpenTestScenario }) => {
  const member = SEED_MEMBERS.find(m => m.user_id === currentUserId && m.org_id === currentOrgId);
  const org = SEED_ORGS.find(o => o.id === currentOrgId);

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-3.5 mb-6 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left Dify Branding */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shadow-blue-600/30">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900 tracking-tight">
                Dify AI Workflow Studio
              </h1>
              <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Published v1.0
              </span>
              <span className="text-[11px] font-mono text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
                Hasura RBAC
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Multi-Tenant Agent Pipeline • 2-Layer Permission Engine
            </p>
          </div>
        </div>

        {/* Right Persona Badge & Run Action */}
        <div className="flex items-center gap-3">
          {member && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span className="text-slate-800 font-semibold">{member.user_name}</span>
              <span className="text-slate-300">•</span>
              <span className="capitalize font-bold text-blue-700">{member.role}</span>
            </div>
          )}

          <button
            onClick={onOpenTestScenario}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-200" />
            <span>Run Scenario Suite</span>
          </button>
        </div>
      </div>
    </header>
  );
};
