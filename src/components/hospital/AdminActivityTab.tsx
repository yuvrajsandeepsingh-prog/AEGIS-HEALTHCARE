import React, { useState } from 'react';
import {
  Clock,
  ShieldAlert,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  FileText,
  User,
  Building2,
  Copy,
  Check
} from 'lucide-react';
import { AccessAuditEvent, MedicalRecordChangeEvent } from '../../types';

interface AdminActivityTabProps {
  auditLogs: AccessAuditEvent[];
  medicalRecordEvents: MedicalRecordChangeEvent[];
  initialSubTab?: 'access_logs' | 'record_changes';
}

export const AdminActivityTab: React.FC<AdminActivityTabProps> = ({
  auditLogs,
  medicalRecordEvents,
  initialSubTab = 'access_logs'
}) => {
  const [subTab, setSubTab] = useState<'access_logs' | 'record_changes'>(initialSubTab);

  React.useEffect(() => {
    if (initialSubTab) setSubTab(initialSubTab);
  }, [initialSubTab]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch =
      log.accessedByName.toLowerCase().includes(search.toLowerCase()) ||
      log.purpose.toLowerCase().includes(search.toLowerCase()) ||
      (log.justification && log.justification.toLowerCase().includes(search.toLowerCase())) ||
      log.department.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'all' || log.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const filteredRecordChanges = medicalRecordEvents.filter(ev => {
    return (
      ev.fieldName.toLowerCase().includes(search.toLowerCase()) ||
      ev.changedByName.toLowerCase().includes(search.toLowerCase()) ||
      ev.clinicalReason.toLowerCase().includes(search.toLowerCase()) ||
      ev.newValue.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* Tab Switcher & Stats Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSubTab('access_logs')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              subTab === 'access_logs'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Access Audit Trails ({auditLogs.length})
          </button>
          <button
            onClick={() => setSubTab('record_changes')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              subTab === 'record_changes'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Medical Record Modifications ({medicalRecordEvents.length})
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Real-Time Governance Active
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by clinician, justification, department, or modified field..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {subTab === 'access_logs' && (
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700 font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Access Roles</option>
              <option value="doctor">Doctor</option>
              <option value="nurse">Nurse</option>
              <option value="management">Hospital Management</option>
              <option value="patient">Patient</option>
            </select>
          </div>
        )}
      </div>

      {/* Subtab 1: Access Logs */}
      {subTab === 'access_logs' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" />
              <h3 className="text-sm font-bold text-slate-800">
                Patient Record Access History ({filteredLogs.length} events)
              </h3>
            </div>
            <p className="text-xs text-slate-500">HIPAA & NABH Immutable Audit Log</p>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredLogs.map((log) => {
              const isBreakGlass = Boolean(log.isEmergencyBreakGlass);

              return (
                <div key={log.id} className="p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-slate-900">{log.accessedByName}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${
                          log.role === 'doctor'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : log.role === 'nurse'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}>
                          {log.role}
                        </span>

                        {isBreakGlass && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                            <ShieldAlert className="w-3 h-3 text-amber-700" />
                            EMERGENCY BREAK-GLASS
                          </span>
                        )}

                        <span className="text-xs text-slate-400 font-mono">
                          {log.accessedAt}
                        </span>
                      </div>

                      <div className="text-sm text-slate-700">
                        <span className="font-medium text-slate-800">{log.department}:</span> {log.purpose}
                      </div>

                      {log.justification && (
                        <p className="text-xs text-amber-900 bg-amber-50 p-2 rounded border border-amber-200">
                          <strong>Justification:</strong> {log.justification}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                        <span className="inline-flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          Patient ID: <strong className="text-slate-700 font-mono">{log.patientId}</strong>
                        </span>
                        {log.encounterId && (
                          <span className="inline-flex items-center gap-1 font-mono">
                            Encounter: {log.encounterId}
                            <button
                              onClick={() => handleCopy(log.encounterId)}
                              className="text-slate-400 hover:text-slate-600 ml-0.5"
                              title="Copy ID"
                            >
                              {copiedId === log.encounterId ? (
                                <Check className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-mono text-slate-400 bg-slate-100 px-2 py-1 rounded-sm border border-slate-200">
                        {log.id}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredLogs.length === 0 && (
              <div className="p-8 text-center text-slate-500">
                <Clock className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                <p className="text-sm">No access audit events match your filters.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Subtab 2: Medical Record Changes */}
      {subTab === 'record_changes' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-500" />
              <h3 className="text-sm font-bold text-slate-800">
                Medication, Allergy & Care Plan Event Stream ({filteredRecordChanges.length} events)
              </h3>
            </div>
            <p className="text-xs text-slate-500">Clinical Change Tracking</p>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredRecordChanges.map((ev) => (
              <div key={ev.id} className="p-4 hover:bg-slate-50 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {ev.fieldName}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">{ev.timestamp}</span>
                    </div>

                    <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-2">
                      <div>
                        <span className="text-slate-400 font-medium">Previous:</span>{' '}
                        <span className="line-through text-slate-500">{ev.previousValue}</span>
                      </div>
                      <div>
                        <span className="text-indigo-600 font-medium">Updated:</span>{' '}
                        <span className="font-semibold text-slate-800">{ev.newValue}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                      <span>
                        Reason: <strong className="text-slate-700">{ev.clinicalReason}</strong>
                      </span>
                      <span>
                        Author / Clinician: <strong className="text-slate-700">{ev.changedByName} ({ev.role})</strong>
                      </span>
                      {ev.encounterId && (
                        <span className="font-mono text-slate-400">
                          Enc: {ev.encounterId}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="text-xs font-mono text-slate-400 bg-slate-100 px-2 py-1 rounded-sm border border-slate-200 self-start">
                    {ev.id}
                  </span>
                </div>
              </div>
            ))}

            {filteredRecordChanges.length === 0 && (
              <div className="p-8 text-center text-slate-500">
                <FileText className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                <p className="text-sm">No medical record events match your filters.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
