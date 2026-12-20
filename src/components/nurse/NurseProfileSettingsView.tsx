import React from 'react';
import {
  Award,
  Building2,
  FileCheck2,
  GraduationCap,
  Mail,
  Phone,
  ShieldCheck,
  UserCog
} from 'lucide-react';
import { NurseProfile, UserAccount } from '../../types';

interface NurseProfileSettingsViewProps {
  account: UserAccount;
  profile?: NurseProfile;
  assignedPatientsCount: number;
}

export const NurseProfileSettingsView: React.FC<NurseProfileSettingsViewProps> = ({
  account,
  profile,
  assignedPatientsCount
}) => {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-[#1D1D1F] tracking-tight">
          Profile & Credentials
        </h1>
        <p className="text-sm text-[#626B73] mt-0.5">
          Nursing assignment, licensing credentials, and authorized access scope.
        </p>
      </div>

      {/* Primary Profile Card */}
      <div className="rounded-2xl border border-[#E2E8ED] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#287C73] text-white flex items-center justify-center shrink-0">
            <UserCog className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-[#1D1D1F]">
                {profile?.name || account.name}
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#E7F2EE] text-[#1E5E57] border border-[#CFE3DC]">
                <ShieldCheck className="w-3 h-3 text-[#287C73]" />
                {profile?.verificationStatus === 'verified' ? 'Verified' : 'Active Staff'}
              </span>
            </div>
            <p className="text-sm text-[#626B73] mt-0.5">
              {profile?.designation || account.title || 'Registered Nurse'}
            </p>
            <p className="text-xs text-[#626B73] mt-1">
              {profile?.department || account.department} · {profile?.ward || 'Inpatient Ward'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-[#E2E8ED] bg-[#F5F5F7] px-3 py-2">
            <p className="text-[#626B73]">License</p>
            <p className="font-semibold text-[#1D1D1F] mt-0.5">
              {profile?.licenseNumber || account.licenseNumber || 'On file'}
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8ED] bg-[#F5F5F7] px-3 py-2">
            <p className="text-[#626B73]">Assigned Scope</p>
            <p className="font-semibold text-[#1D1D1F] mt-0.5 tabular-nums">
              {assignedPatientsCount} patients
            </p>
          </div>
        </div>
      </div>

      {/* Contact & Assignment Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#E2E8ED] bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1D1D1F]">
            <Building2 className="w-4 h-4 text-[#287C73]" />
            Hospital Assignment
          </div>
          <dl className="divide-y divide-[#E2E8ED] text-xs">
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#626B73]">Hospital</dt>
              <dd className="text-[#1D1D1F] font-medium text-right">
                {profile?.hospitalAffiliation || account.hospitalName}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#626B73]">Department</dt>
              <dd className="text-[#1D1D1F] font-medium text-right">
                {profile?.department || account.department || '—'}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#626B73]">Ward</dt>
              <dd className="text-[#1D1D1F] font-medium text-right">{profile?.ward || '—'}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#626B73]">Nursing Station</dt>
              <dd className="text-[#1D1D1F] font-medium text-right">
                {profile?.nursingStation || '—'}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#626B73]">Experience / Tenure</dt>
              <dd className="text-[#1D1D1F] font-medium text-right">
                {profile
                  ? `${profile.yearsOfExperience} yrs (${profile.tenure})`
                  : '—'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-[#E2E8ED] bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1D1D1F]">
            <Mail className="w-4 h-4 text-[#287C73]" />
            Contact & Access
          </div>
          <dl className="divide-y divide-[#E2E8ED] text-xs">
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#626B73]">Work Email</dt>
              <dd className="text-[#1D1D1F] font-medium text-right break-all">
                {profile?.email || account.email}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#626B73]">Work Phone</dt>
              <dd className="text-[#1D1D1F] font-medium text-right flex items-center gap-1">
                <Phone className="w-3 h-3 text-[#626B73]" />
                {profile?.workPhone || account.phone || '—'}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#626B73]">Staff ID</dt>
              <dd className="text-[#1D1D1F] font-medium text-right">
                {profile?.staffId || account.id}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#626B73]">Role Isolation Policy</dt>
              <dd className="text-[#1E5E57] font-medium text-right">
                Assigned Patients Only
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Education & Certifications */}
      {profile && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-[#E2E8ED] bg-white p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1D1D1F]">
              <GraduationCap className="w-4 h-4 text-[#287C73]" />
              Education
            </div>
            <ul className="space-y-2.5 text-xs">
              {profile.education.map((edu, idx) => (
                <li
                  key={`${edu.qualification}-${idx}`}
                  className="rounded-xl border border-[#E2E8ED] bg-[#F5F5F7]/50 p-3"
                >
                  <p className="font-semibold text-[#1D1D1F]">{edu.qualification}</p>
                  <p className="text-[#626B73] mt-0.5">
                    {edu.institution}, {edu.location} · Class of {edu.graduationYear}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#E2E8ED] bg-white p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1D1D1F]">
              <Award className="w-4 h-4 text-[#287C73]" />
              Certifications & Credentials
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.additionalCertifications.map((cert) => (
                <span
                  key={cert}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8ED] bg-[#F5F5F7] px-2.5 py-1.5 text-xs font-medium text-[#1D1D1F]"
                >
                  <FileCheck2 className="w-3.5 h-3.5 text-[#287C73]" />
                  {cert}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <p className="text-xs text-[#626B73]">
        Credential records are managed by the Hospital Nursing Governance Office (read-only in this portal).
      </p>
    </div>
  );
};
