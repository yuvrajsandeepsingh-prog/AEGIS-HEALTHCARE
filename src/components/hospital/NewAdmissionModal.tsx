import React, { useState } from 'react';
import {
  X,
  Bed,
  CheckCircle2,
  AlertTriangle,
  Stethoscope,
  HeartPulse,
  Building2,
  Calendar,
  User,
  ShieldCheck
} from 'lucide-react';
import { DoctorProfile, NurseProfile, DepartmentInfo, Patient } from '../../types';

interface NewAdmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  doctors: DoctorProfile[];
  nurses: NurseProfile[];
  departments: DepartmentInfo[];
  existingPatients: Patient[];
  onAdmit: (params: {
    name: string;
    mrn?: string;
    age: number;
    gender: 'Male' | 'Female' | 'Other';
    dob: string;
    bloodType: string;
    allergies: string[];
    primaryDoctorId: string;
    assignedNurseId: string;
    departmentName: string;
    roomNumber: string;
    bedNumber: string;
    diagnosis: string;
  }) => void;
  initialRoomNumber?: string;
}

export const NewAdmissionModal: React.FC<NewAdmissionModalProps> = ({
  isOpen,
  onClose,
  doctors,
  nurses,
  departments,
  existingPatients,
  onAdmit,
  initialRoomNumber
}) => {
  const [mode, setMode] = useState<'existing' | 'new'>('existing');
  const [selectedExistingId, setSelectedExistingId] = useState(
    existingPatients.find((p) => p.admissionStatus !== 'admitted')?.id || existingPatients[0]?.id || ''
  );

  const [name, setName] = useState('');
  const [age, setAge] = useState(52);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [dob, setDob] = useState('1974-06-18');
  const [bloodType, setBloodType] = useState('O Positive');
  const [allergiesText, setAllergiesText] = useState('Penicillin (mild rash)');
  const [primaryDoctorId, setPrimaryDoctorId] = useState(doctors[0]?.id || '');
  const [assignedNurseId, setAssignedNurseId] = useState(nurses[0]?.id || '');
  const [departmentName, setDepartmentName] = useState(departments[0]?.name || '');
  const [roomNumber, setRoomNumber] = useState(initialRoomNumber || 'Ward 4B - Bed 418');
  const [diagnosis, setDiagnosis] = useState('Elective Laparoscopic Inguinal Hernia Repair');

  React.useEffect(() => {
    if (initialRoomNumber) {
      setRoomNumber(initialRoomNumber);
    }
  }, [initialRoomNumber]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === 'existing') {
      const match = existingPatients.find((p) => p.id === selectedExistingId);
      if (match) {
        onAdmit({
          name: match.name,
          mrn: match.mrn,
          age: match.age,
          gender: match.gender,
          dob: match.dob,
          bloodType: match.bloodType,
          allergies: match.allergies,
          primaryDoctorId,
          assignedNurseId,
          departmentName,
          roomNumber,
          bedNumber: roomNumber.split('-').pop()?.trim() || 'Bed 01',
          diagnosis: diagnosis || match.diagnosis
        });
        onClose();
        return;
      }
    }

    if (!name.trim()) return;

    onAdmit({
      name,
      age: Number(age) || 45,
      gender,
      dob,
      bloodType,
      allergies: allergiesText.split(',').map((s) => s.trim()).filter(Boolean),
      primaryDoctorId,
      assignedNurseId,
      departmentName,
      roomNumber,
      bedNumber: roomNumber.split('-').pop()?.trim() || 'Bed 01',
      diagnosis
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 space-y-5 border border-slate-200 animate-in fade-in max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
              <Bed className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900">Register Inpatient Admission</h3>
              <p className="text-xs text-slate-500">
                Formal room assignment, clinical triage, and clinician access authorization
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Toggle (Segmented control) */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs">
          <button
            type="button"
            onClick={() => setMode('existing')}
            className={`flex-1 py-1.5 rounded-lg font-medium transition-colors ${
              mode === 'existing' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600'
            }`}
          >
            Admit Outpatient / Existing Patient
          </button>
          <button
            type="button"
            onClick={() => setMode('new')}
            className={`flex-1 py-1.5 rounded-lg font-medium transition-colors ${
              mode === 'new' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600'
            }`}
          >
            New Patient Registration
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {mode === 'existing' ? (
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Select Registered Patient:</label>
              <select
                value={selectedExistingId}
                onChange={(e) => {
                  setSelectedExistingId(e.target.value);
                  const p = existingPatients.find((pat) => pat.id === e.target.value);
                  if (p) setDiagnosis(p.diagnosis);
                }}
                className="w-full text-xs text-slate-800 p-2.5 border border-slate-300 rounded-xl bg-white"
              >
                {existingPatients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.mrn}) — Current: {p.admissionStatus}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Full Name:</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Arthur Pendelton"
                  className="w-full text-xs text-slate-800 p-2.5 border border-slate-300 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Age:</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full text-xs text-slate-800 p-2.5 border border-slate-300 rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Blood Type:</label>
                  <input
                    type="text"
                    value={bloodType}
                    onChange={(e) => setBloodType(e.target.value)}
                    className="w-full text-xs text-slate-800 p-2.5 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Admitting Diagnosis / Condition:</label>
            <input
              type="text"
              required
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              className="w-full text-xs text-slate-800 p-2.5 border border-slate-300 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Department:</label>
              <select
                value={departmentName}
                onChange={(e) => setDepartmentName(e.target.value)}
                className="w-full text-xs text-slate-800 p-2.5 border border-slate-300 rounded-xl bg-white"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name} ({d.occupiedBeds}/{d.totalBeds} beds)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Assigned Ward & Bed:</label>
              <input
                type="text"
                required
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="Ward 4B - Bed 418"
                className="w-full text-xs text-slate-800 p-2.5 border border-slate-300 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Admitting Attending Doctor:</label>
              <select
                value={primaryDoctorId}
                onChange={(e) => setPrimaryDoctorId(e.target.value)}
                className="w-full text-xs text-slate-800 p-2.5 border border-slate-300 rounded-xl bg-white"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.specialty})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Primary Ward Nurse:</label>
              <select
                value={assignedNurseId}
                onChange={(e) => setAssignedNurseId(e.target.value)}
                className="w-full text-xs text-slate-800 p-2.5 border border-slate-300 rounded-xl bg-white"
              >
                {nurses.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name} ({n.ward})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-[11px] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              Admitting automatically provisions active clinician encounter credentials and audits encounter opening.
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-xs"
            >
              Confirm Admission
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
