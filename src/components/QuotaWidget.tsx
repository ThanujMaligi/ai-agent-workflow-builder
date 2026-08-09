'use client';

import React from 'react';
import { Gauge, CheckCircle2, AlertCircle } from 'lucide-react';
import { Organization } from '@/lib/types';

interface QuotaWidgetProps {
  organization: Organization;
}

export const QuotaWidget: React.FC<QuotaWidgetProps> = ({ organization }) => {
  const percentage = Math.min(100, Math.round((organization.quota_used / organization.quota_limit) * 100));
  const isExhausted = organization.quota_used >= organization.quota_limit;

  return (
    <div className="ui-card p-4 mb-6">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4 text-indigo-600" />
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Monthly Quota ({organization.name})
          </h3>
        </div>
        <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
          {organization.quota_used} / {organization.quota_limit} Runs Used
        </span>
      </div>

      <div className="w-full bg-slate-100 rounded-full h-2.5 mb-2 overflow-hidden border border-slate-200">
        <div
          className={`h-full transition-all duration-300 ${isExhausted ? 'bg-red-500' : 'bg-gradient-to-r from-indigo-500 to-blue-600'}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          {isExhausted ? (
            <AlertCircle className="w-3.5 h-3.5 text-red-600" />
          ) : (
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          )}
          <span>
            {isExhausted ? 'Quota limit reached! Hasura Action will block new runs.' : `${organization.quota_limit - organization.quota_used} execution slots remaining.`}
          </span>
        </div>
        <span className="font-mono font-semibold text-slate-600">{percentage}% Consumed</span>
      </div>
    </div>
  );
};
