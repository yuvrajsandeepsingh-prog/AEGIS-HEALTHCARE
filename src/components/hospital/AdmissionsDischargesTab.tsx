import React, { useState } from 'react';
import {
  Bed,
  LogOut,
  Users,
  Search,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Building2,
  AlertTriangle,
  Info
} from 'lucide-react';
import { Patient } from '../../types';

interface AdmissionsDischargesTabProps {
  patients: Patient[];
  onDischarge: (patient: Patient) => void;
  onOpenNewAdmissionModal: () => void;
  initialFilter?: 'all' | 'admitted' | 'post_discharge';
}

export const AdmissionsDischargesTab: React.FC<AdmissionsDischargesTabProps> = ({
  patients,
  onDischarge,
  onOpenNewAdmissionModal,
  initialFilter = 'all'
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'admitted' | 'post_discharge'>(initialFilter);

  React.useEffect(() => {
    if (initialFilter) setFilter(initialFilter);
  }, [initialFilter]);

  const activeInpatients = patients.filter((p) => p.admissionStatus === 'admitted');
  const dischargedPatients = patients.filter((p) => p.admissionStatus === 'post_discharge');

  const filteredPatients = patients.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.mrn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.diagnosis.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.roomNumber.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter =
      filter === 'all' || p.admissionStatus === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      {/* Overview Metric Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-2xs">
          <span className="text-slate-400 block text-[10px] uppercase font-bold">Active Inpatient Census</span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">
            {activeInpatients.length} Inpatients
          </span>
          <span className="text-[11px] text-slate-500 mt-0.5 block">
            Occupying surgical & acute care beds
          </span>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-2xs">
          <span className="text-slate-400 block text-[10px] uppercase font-bold">Post-Discharge Surveillance</span>
          <span className="text-2xl font-black text-teal-800 mt-1 block">
            {dischargedPatients.length} Patients
          </span>
          <span className="text-[11px] text-teal-900/80 mt-0.5 block">
            Encounter authorization expired; home care plan active
          </span>
        </div>

        <div className="p-5 bg-gradient-to-br from-indigo-50 to-slate-50 rounded-3xl border border-indigo-100 flex flex-col justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-indigo-900 block">Admissions & Triage</span>
            <p className="text-xs text-indigo-950 mt-1">
              Admit emergency triage or ambulatory surgical candidates.
            </p>
          </div>
          <button
            onClick={onOpenNewAdmissionModal}
            className="mt-3 py-2 px-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-2xs transition-colors self-start"
          >
            <Bed className="w-4 h-4" />
            <span>Admit New Patient</span>
          </button>
        </div>
      </div>

      {/* Roster Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-sm text-slate-900">
              Inpatient Bed Roster & Encounter Authorization Expiry
            </h3>
            <p className="text-xs text-slate-500">
              Discharging an inpatient revokes clinician write credentials and closes the active hospital encounter
            </p>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search bed, name, MRN..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="text-xs text-slate-800 pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white outline-none"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'admitted', label: 'Admitted' },
                  { id: 'post_discharge', label: 'Discharged' }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                    filter === tab.id ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredPatients.map((pat) => {
            const isAdmitted = pat.admissionStatus === 'admitted';
            return (
              <div
                key={pat.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs shrink-0">
                    {pat.name[0]}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-slate-900">{pat.name}</h4>
                      <span className="font-mono text-xs text-slate-500">{pat.mrn}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isAdmitted
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-teal-100 text-teal-900'
                        }`}
                      >
                        {isAdmitted ? 'Active Inpatient' : 'Discharged (Post-Discharge)'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mt-0.5">
                      {pat.diagnosis}
                    </p>

                    <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-x-2 pt-1">
                      <span>Bed: <strong>{pat.roomNumber}</strong></span>
                      <span aria-hidden="true">·</span>
                      <span>Attending: <strong>{pat.primaryDoctorName}</strong></span>
                      <span aria-hidden="true">·</span>
                      <span>Nurse: <strong>{pat.assignedNurseName}</strong></span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">Encounter: {pat.currentEncounterId}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {isAdmitted ? (
                    <button
                      onClick={() => onDischarge(pat)}
                      className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Finalize Discharge</span>
                    </button>
                  ) : (
                    <div className="text-right text-[11px] text-teal-800 bg-teal-50 px-3 py-1.5 rounded-xl border border-teal-200 font-semibold">
                      <span>Inpatient Authorization Expired ✓</span>
                      <span className="text-[10px] text-slate-500 block">Longitudinal Record Preserved</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
