import React, { useState } from 'react';
import {
  Search,
  Filter,
  Users,
  Eye,
  Stethoscope,
  Activity,
  Pill,
  FileText,
  Calendar,
  Clock,
  ShieldAlert,
  ChevronRight,
  PlusCircle,
  Building2,
  CheckCircle2
} from 'lucide-react';
import { Patient } from '../../types';
import { healthStore } from '../../services/healthStore';
import { getPatientConditionOverview } from './PatientConditionOverview';

interface DoctorPatientListProps {
  patients: Patient[];
  selectedPatientId: string;
  onSelectPatient: (patientId: string, tab?: 'overview' | 'meds' | 'reports') => void;
  onOpenAssignTaskModal?: (patient: Patient) => void;
}

export const DoctorPatientList: React.FC<DoctorPatientListProps> = ({
  patients,
  selectedPatientId,
  onSelectPatient,
  onOpenAssignTaskModal
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'admitted' | 'post_discharge' | 'outpatient'>('all');

  // Filter patients based on user input
  const filteredPatients = patients.filter((patient) => {
    // Status filter
    if (statusFilter !== 'all' && patient.admissionStatus !== statusFilter) {
      return false;
    }
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const nameMatch = patient.name.toLowerCase().includes(q);
      const mrnMatch = patient.mrn.toLowerCase().includes(q);
      const diagMatch = (patient.diagnosis || '').toLowerCase().includes(q);
      return nameMatch || mrnMatch || diagMatch;
    }
    return true;
  });

  const countAdmitted = patients.filter((p) => p.admissionStatus === 'admitted').length;
  const countDischarged = patients.filter((p) => p.admissionStatus === 'post_discharge').length;

  return (
    <div className="space-y-5">
      {/* Top Controls & Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Assigned Clinical Patient Directory
              </h3>
              <p className="text-xs text-slate-500">
                Primary authorized caseload for Dr. Alistair Chen ({patients.length} active patients)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">
              Showing <strong className="text-slate-900">{filteredPatients.length}</strong> of {patients.length} patients
            </span>
          </div>
        </div>

        {/* Search & Filter Row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by patient name, MRN, or diagnosis..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs overflow-x-auto">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors shrink-0 ${
                statusFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Patients ({patients.length})
            </button>
            <button
              onClick={() => setStatusFilter('admitted')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors shrink-0 ${
                statusFilter === 'admitted'
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Admitted Inpatient ({countAdmitted})
            </button>
            <button
              onClick={() => setStatusFilter('post_discharge')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors shrink-0 ${
                statusFilter === 'post_discharge'
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Post-Discharge ({countDischarged})
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Patient Table (hidden on mobile, visible on md+) */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50/80 text-slate-600 border-b border-slate-200 font-bold tracking-tight">
              <th className="py-3.5 px-4">Patient & MRN</th>
              <th className="py-3.5 px-4">Primary Diagnosis</th>
              <th className="py-3.5 px-4">Care Status</th>
              <th className="py-3.5 px-4">Latest Vitals</th>
              <th className="py-3.5 px-4">Medications</th>
              <th className="py-3.5 px-4">Next Appointment</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredPatients.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-500">
                  <p className="font-semibold text-slate-700">No matching patient records found</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Try adjusting your search query or clear care status filters.
                  </p>
                </td>
              </tr>
            ) : (
              filteredPatients.map((pat) => {
                const isSelected = pat.id === selectedPatientId;
                const meds = healthStore.getMedications(pat.id);
                const reports = healthStore.getReports(pat.id);
                const careTasks = healthStore.getCareTasks(pat.id);
                const overview = getPatientConditionOverview(pat, meds, reports, careTasks);
                const appointments = healthStore.getAppointments(pat.id);
                const nextAppt = appointments.find((a) => a.status === 'scheduled');

                // Vitals representation based on patient
                let vitalsText = 'BP 120/80 · HR 72 · 98.6°F';
                if (pat.id === 'pat_david_vance') vitalsText = 'BP 124/78 · HR 72 · 98.4°F';
                if (pat.id === 'pat_elena_garza') vitalsText = 'BP 132/84 · HR 88 · 99.8°F';
                if (pat.id === 'pat_robert_chen') vitalsText = 'BP 138/86 · HR 76 · 98.8°F';
                if (pat.id === 'pat_rachel_maddox') vitalsText = 'BP 118/74 · HR 82 · 98.6°F';
                if (pat.id === 'pat_zoe_kravitz') vitalsText = 'BP 116/72 · HR 68 · 98.2°F';

                return (
                  <tr
                    key={pat.id}
                    onClick={() => onSelectPatient(pat.id, 'overview')}
                    className={`hover:bg-slate-50/80 transition-colors cursor-pointer ${
                      isSelected ? 'bg-indigo-50/40 font-medium' : ''
                    }`}
                  >
                    {/* Patient Name & MRN */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 flex items-center justify-center font-bold text-xs shrink-0">
                          {pat.name.split(' ').map((n) => n[0]).join('')}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block hover:text-indigo-600 transition-colors">
                            {pat.name}
                          </span>
                          <span className="text-[11px] font-mono text-slate-500">
                            MRN: {pat.mrn} · {pat.age}y {pat.gender}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Primary Diagnosis */}
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-semibold text-slate-900 line-clamp-1">
                        {pat.diagnosis}
                      </p>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {overview.inSimpleWords}
                      </p>
                    </td>

                    {/* Care Status */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                          pat.admissionStatus === 'admitted'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : pat.admissionStatus === 'post_discharge'
                            ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        <Building2 className="w-3 h-3 shrink-0" />
                        <span>
                          {pat.admissionStatus === 'admitted'
                            ? `Admitted (${pat.roomNumber || 'Ward'})`
                            : pat.admissionStatus === 'post_discharge'
                            ? 'Post-Discharge Home Care'
                            : 'Outpatient Clinic'}
                        </span>
                      </span>
                    </td>

                    {/* Latest Vitals */}
                    <td className="py-3.5 px-4">
                      <span className="font-mono text-[11px] text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200/80 inline-block">
                        {vitalsText}
                      </span>
                    </td>

                    {/* Active Meds */}
                    <td className="py-3.5 px-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectPatient(pat.id, 'meds');
                        }}
                        className="text-indigo-600 hover:text-indigo-800 font-semibold inline-flex items-center gap-1 text-[11px] hover:underline"
                      >
                        <Pill className="w-3.5 h-3.5" />
                        <span>{meds.length} {meds.length === 1 ? 'Rx Med' : 'Rx Meds'}</span>
                      </button>
                    </td>

                    {/* Next Appointment */}
                    <td className="py-3.5 px-4 text-slate-600">
                      {nextAppt ? (
                        <div className="flex items-center gap-1 text-[11px]">
                          <Calendar className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                          <span className="font-medium text-slate-800">{nextAppt.date} at {nextAppt.time}</span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">Routine follow-up</span>
                      )}
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectPatient(pat.id, 'overview');
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                          isSelected
                            ? 'bg-indigo-600 text-white shadow-2xs'
                            : 'bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Open Chart</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Patient Cards (visible on mobile only) */}
      <div className="block md:hidden space-y-3">
        {filteredPatients.map((pat) => {
          const isSelected = pat.id === selectedPatientId;
          const meds = healthStore.getMedications(pat.id);
          const reports = healthStore.getReports(pat.id);

          return (
            <div
              key={pat.id}
              onClick={() => onSelectPatient(pat.id, 'overview')}
              className={`p-4 rounded-2xl border text-xs space-y-3 transition-all ${
                isSelected
                  ? 'bg-indigo-50/60 border-indigo-300 ring-2 ring-indigo-500/20'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-slate-900 text-sm">{pat.name}</h4>
                    <span className="font-mono text-[10px] text-slate-500">({pat.mrn})</span>
                  </div>
                  <p className="text-slate-600 text-[11px] font-semibold mt-0.5">{pat.diagnosis}</p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    pat.admissionStatus === 'admitted'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-indigo-100 text-indigo-800'
                  }`}
                >
                  {pat.admissionStatus === 'admitted' ? 'Admitted' : 'Post-Discharge'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] p-2.5 bg-slate-50 rounded-xl border border-slate-200/80">
                <div>
                  <span className="text-slate-400 block text-[10px]">Active Meds</span>
                  <span className="font-semibold text-slate-800">{meds.length} Prescriptions</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Reports</span>
                  <span className="font-semibold text-slate-800">{reports.length} Reports</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-500">
                  Room: {pat.roomNumber || 'Outpatient'}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectPatient(pat.id, 'overview');
                  }}
                  className="px-3.5 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-1"
                >
                  <span>Open Chart</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
