import React, { useState } from 'react';
import {
  Search,
  Users,
  Building2,
  Calendar,
  Eye,
  LogOut,
  Bed,
  CheckCircle2,
  Clock,
  AlertTriangle,
  HeartPulse,
  Stethoscope,
  X,
  Phone,
  Mail,
  ShieldAlert
} from 'lucide-react';
import { Patient } from '../../types';

interface PatientDirectoryTabProps {
  patients: Patient[];
  onDischargePatient: (patient: Patient) => void;
  onAdmitNewPatient: () => void;
}

export const PatientDirectoryTab: React.FC<PatientDirectoryTabProps> = ({
  patients,
  onDischargePatient,
  onAdmitNewPatient
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'admitted' | 'outpatient' | 'post_discharge'>('all');
  const [selectedPatientModal, setSelectedPatientModal] = useState<Patient | null>(null);

  const filteredPatients = patients.filter((pat) => {
    const matchesSearch =
      pat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pat.mrn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pat.diagnosis.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pat.primaryDoctorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pat.assignedNurseName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || pat.admissionStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: Patient['admissionStatus']) => {
    switch (status) {
      case 'admitted':
        return (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            Active Inpatient
          </span>
        );
      case 'post_discharge':
        return (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
            Discharged (Remote Monitoring)
          </span>
        );
      case 'outpatient':
        return (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200">
            Ambulatory Outpatient
          </span>
        );
      case 'observation':
        return (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
            Observation Unit
          </span>
        );
      default:
        return (
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-700" />
              <span>Comprehensive Patient Registry & Master Index</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Active inpatients, outpatient clinic admissions, and post-discharge surveillance
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onAdmitNewPatient}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors"
            >
              <Bed className="w-4 h-4" />
              <span>Register Inpatient Admission</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search patient name, MRN, condition, or physician..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs text-slate-800 pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white outline-none"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs overflow-x-auto">
            {(
              [
                { id: 'all', label: 'All Patients' },
                { id: 'admitted', label: 'Inpatients' },
                { id: 'outpatient', label: 'Ambulatory' },
                { id: 'post_discharge', label: 'Discharged' }
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                onClick={() => setStatusFilter(item.id)}
                className={`flex-1 px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap text-center ${
                  statusFilter === item.id
                    ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Patients Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="divide-y divide-slate-100">
          {filteredPatients.map((pat) => (
            <div
              key={pat.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs">
                  {pat.name[0]}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-bold text-sm text-slate-900">{pat.name}</h4>
                    <span className="font-mono text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {pat.mrn}
                    </span>
                    {getStatusBadge(pat.admissionStatus)}
                  </div>

                  <p className="text-xs text-slate-600 mt-1">
                    {pat.diagnosis}
                  </p>

                  {/* Zero-Pill Unboxed Metadata with Typographic Separators */}
                  <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-slate-400 pt-1.5">
                    <span>{pat.age} yrs · {pat.gender}</span>
                    <span aria-hidden="true">·</span>
                    <span>Blood: <strong className="text-slate-600">{pat.bloodType}</strong></span>
                    <span aria-hidden="true">·</span>
                    <span>Room: <strong className="text-slate-700">{pat.roomNumber}</strong></span>
                    <span aria-hidden="true">·</span>
                    <span>Attending: <strong className="text-slate-700">{pat.primaryDoctorName}</strong></span>
                    <span aria-hidden="true">·</span>
                    <span>Primary RN: <strong className="text-slate-700">{pat.assignedNurseName}</strong></span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <button
                  onClick={() => setSelectedPatientModal(pat)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Inspect Record</span>
                </button>

                {pat.admissionStatus === 'admitted' && (
                  <button
                    onClick={() => onDischargePatient(pat)}
                    className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Discharge</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredPatients.length === 0 && (
          <div className="p-12 text-center text-slate-500">
            <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-sm text-slate-700">No patients match your search criteria.</p>
          </div>
        )}
      </div>

      {/* Patient Detail Modal */}
      {selectedPatientModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 space-y-4 border border-slate-200 animate-in fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">
                  {selectedPatientModal.name[0]}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{selectedPatientModal.name}</h4>
                  <p className="text-xs text-slate-500 font-mono">
                    MRN: {selectedPatientModal.mrn} · DOB: {selectedPatientModal.dob} ({selectedPatientModal.age} yo)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedPatientModal(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Diagnosis & Status</span>
                <span className="font-bold text-slate-900 block">{selectedPatientModal.diagnosis}</span>
                <span className="text-[11px] text-slate-500 block">Encounter: {selectedPatientModal.currentEncounterId}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Attending Surgeon</span>
                  <span className="font-bold text-slate-900 block mt-0.5">{selectedPatientModal.primaryDoctorName}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Primary RN</span>
                  <span className="font-bold text-slate-900 block mt-0.5">{selectedPatientModal.assignedNurseName}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-rose-50 border border-rose-100">
                <span className="text-[10px] uppercase font-bold text-rose-900 block">Allergy Safety Profile</span>
                <div className="text-rose-950 font-medium mt-0.5">
                  {selectedPatientModal.allergies.join(', ') || 'No known drug allergies (NKDA)'}
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Emergency Contacts</span>
                <div className="space-y-1.5">
                  {selectedPatientModal.emergencyContacts.map((c) => (
                    <div key={c.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800">{c.name}</span> ({c.relationship})
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">{c.phone}</div>
                      </div>
                      {c.isPrimary && (
                        <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                          Primary
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedPatientModal(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold"
              >
                Close Summary
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
