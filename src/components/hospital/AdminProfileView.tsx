import React from 'react';
import { Building2, Lock, Mail, Phone, ShieldCheck, UserCog } from 'lucide-react';
import { healthStore } from '../../services/healthStore';

export const AdminProfileView: React.FC = () => {
  const user = healthStore.getCurrentUser();
  const session = healthStore.getCurrentSession();
  const hospitalName = healthStore.getHospitalName();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-[#1D1D1F] tracking-tight">
          Administrator Profile
        </h1>
        <p className="text-sm text-[#626B73] mt-0.5">
          Authenticated account credentials, institutional assignment, and access governance scope.
        </p>
      </div>

      <div className="rounded-2xl border border-[#E2E8ED] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#287C73] text-white flex items-center justify-center shrink-0">
            <UserCog className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-[#1D1D1F]">{user.name}</h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#E7F2EE] text-[#1E5E57] border border-[#CFE3DC]">
                <ShieldCheck className="w-3 h-3 text-[#287C73]" />
                {user.verificationStatus === 'verified' ? 'Verified' : 'Active'}
              </span>
            </div>
            <p className="text-sm text-[#626B73] mt-0.5">
              {user.title || 'Hospital Operations Administrator'}
            </p>
            <p className="text-xs text-[#626B73] mt-1">{hospitalName}</p>
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8ED] bg-[#F5F5F7] px-3.5 py-2 text-xs">
          <p className="text-[#626B73]">Role Scope</p>
          <p className="font-semibold text-[#1D1D1F] mt-0.5">Hospital Administration</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#E2E8ED] bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1D1D1F]">
            <Building2 className="w-4 h-4 text-[#287C73]" />
            Institutional Affiliation
          </div>
          <dl className="divide-y divide-[#E2E8ED] text-xs">
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#626B73]">Primary Facility</dt>
              <dd className="text-[#1D1D1F] font-medium text-right">{hospitalName}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#626B73]">Department</dt>
              <dd className="text-[#1D1D1F] font-medium text-right">
                {user.department || 'Executive Operations'}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#626B73]">Email</dt>
              <dd className="text-[#1D1D1F] font-medium text-right inline-flex items-center gap-1 break-all">
                <Mail className="w-3 h-3 text-[#626B73]" />
                {user.email}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#626B73]">Phone</dt>
              <dd className="text-[#1D1D1F] font-medium text-right inline-flex items-center gap-1">
                <Phone className="w-3 h-3 text-[#626B73]" />
                {user.phone || '—'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-[#E2E8ED] bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1D1D1F]">
            <Lock className="w-4 h-4 text-[#287C73]" />
            Session & Permission Boundaries
          </div>
          <dl className="divide-y divide-[#E2E8ED] text-xs">
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#626B73]">Authentication Method</dt>
              <dd className="text-[#1D1D1F] font-medium">
                {session?.authMethod === 'biometric' ? 'Biometric Passkey' : 'Password'}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#626B73]">Session Started</dt>
              <dd className="text-[#1D1D1F] font-medium tabular-nums">
                {session?.loginTimestamp || 'Active'}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#626B73]">Clinical Order Authority</dt>
              <dd className="text-[#626B73] font-medium text-right">
                Restricted (Non-Clinical Role)
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#626B73]">Account ID</dt>
              <dd className="text-[#1D1D1F] font-mono text-[11px]">{user.id}</dd>
            </div>
          </dl>
        </div>
      </div>

      <p className="text-xs text-[#626B73]">
        Role permissions are enforced separately from clinical roles. Administrative accounts manage operations, resources, credential review, and finance without clinical prescribing rights.
      </p>
    </div>
  );
};
