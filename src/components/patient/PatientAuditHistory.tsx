import React from 'react';
import {
  Eye,
  ShieldCheck,
  AlertTriangle,
  Clock,
  User,
  Building2,
  Lock,
  CheckCircle2,
  Info
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';

export const PatientAuditHistory: React.FC = () => {
  const patient = healthStore.getSelectedPatient();
  const audits = healthStore.getAccessAudits(patient.id);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
          <span>Security & Compliance Transparency</span>
          <span>·</span>
          <span className="font-medium text-teal-700">HIPAA & GDPR Access Audit</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Medical Record Access History
        </h1>
        <p className="text-xs text-slate-600">
          Every clinical access, nurse verification, and emergency break-glass event is cryptographically timestamped and audited
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <span className="font-bold text-xs text-slate-800">
            Total Access Log Events ({audits.length})
          </span>
          <span className="text-[11px] text-slate-500">Immutable Audit Trail</span>
        </div>

        <div className="divide-y divide-slate-100">
          {audits.map((item) => {
            const isBreakGlass = item.isEmergencyBreakGlass;
            return (
              <div
                key={item.id}
                className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                  isBreakGlass ? 'bg-rose-50/50' : 'hover:bg-slate-50/60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                      isBreakGlass
                        ? 'bg-rose-600 text-white'
                        : item.role === 'doctor'
                        ? 'bg-indigo-100 text-indigo-700'
                        : item.role === 'nurse'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {isBreakGlass ? <AlertTriangle className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900">{item.accessedByName}</span>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {item.role}
                      </span>
                      {isBreakGlass && (
                        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-600 text-white animate-pulse">
                          Break Glass Emergency Access
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      <strong>Purpose: </strong> {item.purpose}
                    </p>
                    {item.justification && (
                      <div className="mt-1 p-2 rounded-lg bg-rose-100/60 border border-rose-200 text-rose-900 text-xs font-medium">
                        <strong>Clinical Justification: </strong> {item.justification}
                      </div>
                    )}
                    <div className="text-[11px] text-slate-400 flex items-center gap-2 pt-0.5">
                      <span>Department: {item.department}</span>
                      <span>·</span>
                      <span>Encounter: {item.encounterId}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs font-mono font-medium text-slate-500 block">
                    {new Date(item.accessedAt).toLocaleDateString()}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    {new Date(item.accessedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
