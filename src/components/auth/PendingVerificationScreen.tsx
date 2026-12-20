import React, { useState } from 'react';
import {
  ShieldAlert,
  Clock,
  CheckCircle2,
  FileCheck2,
  Building2,
  LogOut,
  Stethoscope,
  Activity,
  Award,
  Sparkles
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { UserAccount } from '../../types';

interface PendingVerificationScreenProps {
  user: UserAccount;
  onVerified: () => void;
  onLogout: () => void;
}

export const PendingVerificationScreen: React.FC<PendingVerificationScreenProps> = ({
  user,
  onVerified,
  onLogout
}) => {
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSimulateVerification = () => {
    setIsVerifying(true);
    setTimeout(() => {
      healthStore.verifyAccount(user.id);
      setIsVerifying(false);
      onVerified();
    }, 800);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFFFFF] via-[#F5F5F7] to-[#E4EDF8]/60 text-[#1D1D1F] flex flex-col justify-between p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-2xl w-full mx-auto my-auto space-y-6">
        
        {/* Card */}
        <div className="bg-[#FFFFFF] text-[#1D1D1F] rounded-3xl p-6 sm:p-8 shadow-xl border border-[#E2E8ED] space-y-6 text-left">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Clock className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200">
                  Credentialing in Progress
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                  Medical Staff Credential Verification
                </h2>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-950 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Practitioner Profile Summary */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900">{user.name}</p>
                <p className="text-xs text-slate-500">{user.title || 'Clinical Specialist'}</p>
              </div>
              <span className="text-xs font-mono font-semibold px-2 py-1 rounded bg-slate-200 text-slate-700">
                {user.licenseNumber || 'License Under Review'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-200">
              <div>
                <span className="text-slate-500">Department:</span>{' '}
                <span className="font-medium text-slate-800">{user.department}</span>
              </div>
              <div>
                <span className="text-slate-500">Facility:</span>{' '}
                <span className="font-medium text-slate-800">{user.hospitalName}</span>
              </div>
              <div>
                <span className="text-slate-500">Registered:</span>{' '}
                <span className="font-medium text-slate-800">{user.registeredDate}</span>
              </div>
              <div>
                <span className="text-slate-500">Role Assigned:</span>{' '}
                <span className="font-semibold text-indigo-700 capitalize">{user.role}</span>
              </div>
            </div>
          </div>

          {/* Verification Protocol Details */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Verification Checkpoints:
            </h4>
            
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">Identity & NPI Registration</span>
                    <p className="text-[11px] text-slate-500">Demographics matched with National Provider Identifier database.</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  PASS
                </span>
              </div>

              <div className="p-3 rounded-xl border border-amber-200 bg-amber-50/50 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
                    <Clock className="w-3.5 h-3.5 animate-spin" />
                  </div>
                  <div>
                    <span className="font-semibold text-slate-900">Hospital Medical Board Primary Source Review</span>
                    <p className="text-[11px] text-amber-900">Awaiting St. Jude Hospital Credentialing Committee sign-off for active clinical orders.</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                  IN REVIEW
                </span>
              </div>
            </div>
          </div>

          {/* Clinical Safety Protocol Notice */}
          <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <p>
              In accordance with hospital bylaws, clinical privileges and medication order entry remain suspended until formal verification is complete.
            </p>
          </div>

          {/* Demo Action: Simulate Approval */}
          <div className="pt-2">
            <button
              onClick={handleSimulateVerification}
              disabled={isVerifying}
              className="w-full py-3 px-4 bg-[#287C73] hover:bg-[#1F655D] text-white rounded-xl font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isVerifying ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Award className="w-4 h-4" />
                  <span>Simulate Hospital Board Approval (Demo Unlock)</span>
                  <Sparkles className="w-3.5 h-3.5 text-[#E7F2EE]" />
                </>
              )}
            </button>
            <p className="text-center text-[11px] text-slate-400 mt-2">
              For demo testing purposes: clicking the button above immediately approves credentials and launches the authorized {user.role} dashboard.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
