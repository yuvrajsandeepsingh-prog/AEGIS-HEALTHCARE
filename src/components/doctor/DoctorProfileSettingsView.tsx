import React from 'react';
import {
  Stethoscope,
  Building2,
  ShieldCheck,
  FileBadge,
  Mail,
  Clock,
  Lock
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { formatClinicalDate } from '../../utils/clinicalDate';

export const DoctorProfileSettingsView: React.FC = () => {
  const user = healthStore.getCurrentUser();
  const profile = healthStore.getDoctorById(user.id);
  const session = healthStore.getCurrentSession();
  const patients = healthStore.getPatients(user.id);
  const simulatedDate = healthStore.getSimulatedDate();
  const simulatedTime = healthStore.getSimulatedTime();

  const initials = user.name
    .replace(/^Dr\.?\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#287C73] text-white flex items-center justify-center text-xl font-semibold shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center flex-wrap gap-2">
              <h1 className="text-xl font-semibold text-[#1D1D1F] tracking-tight">{user.name}</h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E7F2EE] text-[#287C73] border border-[#CFE3DC] text-[11px] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Clinician
              </span>
            </div>
            <p className="text-sm text-[#626B73] mt-0.5">
              {profile?.specialty || user.department || 'Attending Physician'} · {user.hospitalName}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Credentials Card */}
        <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1D1D1F]">
            <FileBadge className="w-4 h-4 text-[#287C73]" />
            <span>Credentials & Affiliation</span>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4 border-b border-[#E2E8ED] pb-2.5">
              <dt className="text-[#626B73]">Department</dt>
              <dd className="font-medium text-[#1D1D1F] text-right">{user.department || 'General Surgery'}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-[#E2E8ED] pb-2.5">
              <dt className="text-[#626B73]">Specialty</dt>
              <dd className="font-medium text-[#1D1D1F] text-right">{profile?.specialty || 'General & Laparoscopic Surgery'}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-[#E2E8ED] pb-2.5">
              <dt className="text-[#626B73]">License Number</dt>
              <dd className="font-mono font-semibold text-[#287C73]">{user.licenseNumber || profile?.licenseNumber || 'Not on file'}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[#626B73]">Hospital</dt>
              <dd className="font-medium text-[#1D1D1F] text-right">{user.hospitalName}</dd>
            </div>
          </dl>
        </div>

        {/* Account & Session Card */}
        <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1D1D1F]">
            <Lock className="w-4 h-4 text-[#287C73]" />
            <span>Account & Access Scope</span>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4 border-b border-[#E2E8ED] pb-2.5">
              <dt className="text-[#626B73] inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> Email
              </dt>
              <dd className="font-medium text-[#1D1D1F] truncate">{user.email}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-[#E2E8ED] pb-2.5">
              <dt className="text-[#626B73] inline-flex items-center gap-1.5">
                <Stethoscope className="w-3.5 h-3.5" /> Authorized Caseload
              </dt>
              <dd className="font-medium text-[#1D1D1F] tabular-nums">{patients.length} assigned patients</dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-[#E2E8ED] pb-2.5">
              <dt className="text-[#626B73] inline-flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" /> Auth Method
              </dt>
              <dd className="font-medium text-[#1D1D1F]">
                {session?.authMethod === 'biometric' ? 'Biometric Passkey' : 'Password Credential'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[#626B73] inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Clinical Clock
              </dt>
              <dd className="font-medium text-[#1D1D1F] tabular-nums">
                {formatClinicalDate(simulatedDate)} · {simulatedTime}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="bg-[#F5F5F7] rounded-[16px] border border-[#E2E8ED] p-4 text-xs text-[#626B73] leading-relaxed">
        Role-based access controls strictly limit chart visibility, search, task assignment, and prescribing to patients assigned to your clinical service. Sign out from the header profile menu to switch accounts.
      </div>
    </div>
  );
};
