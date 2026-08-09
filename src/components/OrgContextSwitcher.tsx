'use client';

import React from 'react';
import { Building2, User, Shield } from 'lucide-react';
import { SEED_MEMBERS, SEED_ORGS } from '@/lib/store';

interface OrgContextSwitcherProps {
  currentUserId: string;
  currentOrgId: string;
  onSelectPersona: (userId: string, orgId: string) => void;
}

export const OrgContextSwitcher: React.FC<OrgContextSwitcherProps> = ({
  currentUserId,
  currentOrgId,
  onSelectPersona,
}) => {
  return (
    <div className="dify-node p-4 mb-6">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-blue-600" />
          <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Workspace Tenant & Persona Switcher (Hasura RLS)
          </h2>
        </div>
        <span className="text-[11px] font-mono text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
          Layer 1 Security Context
        </span>
      </div>

      <p className="text-xs text-slate-500 mb-3">
        Switch user personas below to verify cross-tenant data isolation in real-time.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {SEED_MEMBERS.map((member) => {
          const org = SEED_ORGS.find((o) => o.id === member.org_id);
          const isSelected = member.user_id === currentUserId && member.org_id === currentOrgId;

          return (
            <button
              key={member.id}
              onClick={() => onSelectPersona(member.user_id, member.org_id)}
              className={`p-3 rounded-lg text-left transition-all border ${
                isSelected
                  ? 'bg-blue-50/90 border-blue-500 ring-1 ring-blue-500'
                  : 'bg-slate-50/60 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-bold text-slate-800">
                  {org?.name.includes('Org A') ? 'Apex AI India (Org A)' : 'Nexus Innovations (Org B)'}
                </span>
                <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                  member.role === 'owner' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                  member.role === 'editor' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                  'bg-slate-200 text-slate-700'
                }`}>
                  {member.role}
                </span>
              </div>

              <div className="flex items-center gap-1.5 mb-0.5">
                <User className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-xs font-semibold text-slate-900">{member.user_name}</span>
              </div>
              <div className="text-[11px] text-slate-500 font-mono truncate">{member.user_email}</div>

              {isSelected && (
                <div className="mt-2 text-[10px] text-blue-700 font-bold flex items-center gap-1">
                  <Shield className="w-3 h-3 text-blue-600" /> Active Workspace Context
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
