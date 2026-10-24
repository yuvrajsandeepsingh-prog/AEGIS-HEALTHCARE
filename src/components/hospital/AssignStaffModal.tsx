import React, { useState } from 'react';
import {
  X,
  Stethoscope,
  HeartPulse,
  User,
  CheckCircle2,
  AlertTriangle,
  Briefcase,
  Building2
} from 'lucide-react';
import { Patient, DoctorProfile, NurseProfile } from '../../types';

interface AssignStaffModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient?: Patient | null;
  allPatients: Patient[];
  doctors: DoctorProfile[];
  nurses: NurseProfile[];
  onConfirmAssignment: (patientId: string, doctorId: string, nurseId: string, reason?: string) => void;
}

export const AssignStaffModal: React.FC<AssignStaffModalProps> = ({
  isOpen,
  onClose,
  patient,
  allPatients,
  doctors,
  nurses,
  onConfirmAssignment
}) => {
  const admittedPatients = allPatients.filter((p) => p.admissionStatus === 'admitted');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    patient?.id || admittedPatients[0]?.id || allPatients[0]?.id || ''
  );

  const currentPatient = allPatients.find((p) => p.id === selectedPatientId) || patient || allPatients[0];

  const approvedDoctors = doctors.filter((d) => d.verificationStatus === 'verified');
  const approvedNurses = nurses.filter((n) => n.verificationStatus === 'verified');

  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(
    currentPatient?.primaryDoctorId || approvedDoctors[0]?.id || doctors[0]?.id || ''
  );
  const [selectedNurseId, setSelectedNurseId] = useState<string>(
    currentPatient?.assignedNurseId || approvedNurses[0]?.id || nurses[0]?.id || ''
  );
  const [reason, setReason] = useState('Routine Clinical Roster & Care Team Rebalancing');

  React.useEffect(() => {
    if (isOpen) {
      if (patient?.id) {
        setSelectedPatientId(patient.id);
      }
    }
  }, [isOpen, patient]);

  if (!isOpen) return null;

  const selectedDoctor = doctors.find((d) => d.id === selectedDoctorId);
  const selectedNurse = nurses.find((n) => n.id === selectedNurseId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId || !selectedDoctorId || !selectedNurseId) return;
    onConfirmAssignment(selectedPatientId, selectedDoctorId, selectedNurseId, reason);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95">
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Care Team & Staff Assignment Desk</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Allocate verified attending physician and charge nurse to patient encounter
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-xl">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs">
          {/* Patient Selection */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-800 block">Select Patient Encounter:</label>
            <select
              value={selectedPatientId}
              onChange={(e) => {
                const newPatId = e.target.value;
                setSelectedPatientId(newPatId);
                const p = allPatients.find((pt) => pt.id === newPatId);
                if (p) {
                  if (p.primaryDoctorId) setSelectedDoctorId(p.primaryDoctorId);
                  if (p.assignedNurseId) setSelectedNurseId(p.assignedNurseId);
                }
              }}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
            >
              {allPatients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.mrn}) · {p.roomNumber} · {p.admissionStatus}
                </option>
              ))}
            </select>
          </div>

          {/* Current Care Team Preview */}
          {currentPatient && (
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Current Assignment</span>
                <span className="font-bold text-slate-800 text-xs">
                  {currentPatient.primaryDoctorName} · {currentPatient.assignedNurseName}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                {currentPatient.currentEncounterId}
              </span>
            </div>
          )}

          {/* Doctor Assignment Selection */}
          <div className="space-y-2">
            <label className="font-bold text-slate-800 flex items-center gap-1.5">
              <Stethoscope className="w-4 h-4 text-purple-600" />
              <span>Assign Attending Doctor:</span>
            </label>
            <select
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.specialty}) · Caseload: {d.metrics?.currentlyAssignedPatients || 0} patients · {d.verificationStatus}
                </option>
              ))}
            </select>

            {selectedDoctor && (
              <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-100 flex items-center gap-3">
                <img
                  src={selectedDoctor.avatarUrl || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150'}
                  alt={selectedDoctor.name}
                  className="w-9 h-9 rounded-full object-cover border border-purple-200"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 truncate">{selectedDoctor.name}</span>
                    <span className="px-2 py-0.2 rounded-full text-[9px] font-bold bg-purple-100 text-purple-800">
                      {selectedDoctor.designation}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">
                    {selectedDoctor.department} · License: {selectedDoctor.licenseNumber} · Active Load: {selectedDoctor.metrics?.currentlyAssignedPatients || 0}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Nurse Assignment Selection */}
          <div className="space-y-2">
            <label className="font-bold text-slate-800 flex items-center gap-1.5">
              <HeartPulse className="w-4 h-4 text-rose-600" />
              <span>Assign Charge / Staff Nurse:</span>
            </label>
            <select
              value={selectedNurseId}
              onChange={(e) => setSelectedNurseId(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
            >
              {nurses.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name} ({n.designation}) · Caseload: {n.metrics?.assignedPatientsCount || 0} patients · {n.verificationStatus}
                </option>
              ))}
            </select>

            {selectedNurse && (
              <div className="p-3 bg-rose-50/50 rounded-xl border border-rose-100 flex items-center gap-3">
                <img
                  src={selectedNurse.avatarUrl || 'https://images.unsplash.com/photo-1594824813626-d62f6b403d65?w=150'}
                  alt={selectedNurse.name}
                  className="w-9 h-9 rounded-full object-cover border border-rose-200"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 truncate">{selectedNurse.name}</span>
                    <span className="px-2 py-0.2 rounded-full text-[9px] font-bold bg-rose-100 text-rose-800">
                      {selectedNurse.qualification}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">
                    {selectedNurse.department} · License: {selectedNurse.licenseNumber} · Active Load: {selectedNurse.metrics?.assignedPatientsCount || 0}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Justification / Reason */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-800 block">Assignment Justification / Clinical Note:</label>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Inpatient primary surgeon assignment, ward nurse shift handover..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-slate-600 hover:text-slate-900 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-xs transition-colors"
            >
              Confirm Staff Allocation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
