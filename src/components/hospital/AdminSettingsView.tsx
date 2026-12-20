import React, { useState } from 'react';
import {
  Settings,
  Building2,
  ShieldCheck,
  Lock,
  Clock,
  DollarSign,
  CheckCircle2,
  AlertTriangle,
  Save,
  RotateCcw
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';

interface AdminSettingsViewProps {
  onShowToast: (msg: string) => void;
}

export const AdminSettingsView: React.FC<AdminSettingsViewProps> = ({ onShowToast }) => {
  const currentBillingPolicy = healthStore.getBillingPolicy();
  const [billingRule, setBillingRule] = useState<'calendar_day' | 'night' | '24_hour'>(currentBillingPolicy);
  const [hospitalName, setHospitalName] = useState(healthStore.getHospitalName());
  const [cmoName, setCmoName] = useState('Dr. Alistair Chen, MD');
  const [adminDirector, setAdminDirector] = useState('Marcus Thorne, MHA');
  const [autoRevokeAccess, setAutoRevokeAccess] = useState(true);
  const [requireBreakGlassJustification, setRequireBreakGlassJustification] = useState(true);
  const [discrepancyAuditThreshold, setDiscrepancyAuditThreshold] = useState(5000);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    healthStore.setHospitalName(hospitalName);
    healthStore.setBillingPolicy(billingRule);
    onShowToast('Administrative & institutional policies updated successfully.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Settings className="w-5 h-5 text-indigo-600" />
              Administrative Governance & Institutional Settings
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              HIPAA & NABH Tier-1 Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Configure hospital metadata, inpatient stay billing accrual rules, clinical access expiry thresholds & security policies
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Hospital Entity Details */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 text-xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Building2 className="w-4 h-4 text-indigo-600" />
            <h4 className="font-bold text-slate-900 text-sm">Institutional Hospital Entity & Clinical Leadership</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="font-semibold text-slate-700 block mb-1.5">Hospital Name:</label>
              <input
                type="text"
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1.5">Chief Medical Officer (CMO):</label>
              <input
                type="text"
                value={cmoName}
                onChange={(e) => setCmoName(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1.5">Administrative Director:</label>
              <input
                type="text"
                value={adminDirector}
                onChange={(e) => setAdminDirector(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Inpatient Stay Accrual & Billing Rule */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 text-xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <DollarSign className="w-4 h-4 text-emerald-600" />
            <h4 className="font-bold text-slate-900 text-sm">Inpatient Room Accrual & Billing Rule Policy</h4>
          </div>

          <p className="text-slate-500">
            Select the financial formula applied across all 85 patient stays for calculating room charges upon admission and discharge.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div
              onClick={() => setBillingRule('calendar_day')}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                billingRule === 'calendar_day'
                  ? 'bg-indigo-50/70 border-indigo-400 ring-2 ring-indigo-400/20'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-slate-900">Calendar Day Billing</span>
                {billingRule === 'calendar_day' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Counts each calendar day (including day of admission). Recommended institutional healthcare standard.
              </p>
            </div>

            <div
              onClick={() => setBillingRule('night')}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                billingRule === 'night'
                  ? 'bg-indigo-50/70 border-indigo-400 ring-2 ring-indigo-400/20'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-slate-900">Per Night Stay Billing</span>
                {billingRule === 'night' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Calculates charges based strictly on overnight bed occupancy. Discharges prior to cutoff waive day charges.
              </p>
            </div>

            <div
              onClick={() => setBillingRule('24_hour')}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                billingRule === '24_hour'
                  ? 'bg-indigo-50/70 border-indigo-400 ring-2 ring-indigo-400/20'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-slate-900">24-Hour Rolling Stay</span>
                {billingRule === '24_hour' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Calculates billable increments every full 24 hours from exact admission timestamp.
              </p>
            </div>
          </div>
        </div>

        {/* Security & Access Expiry Governance */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 text-xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Lock className="w-4 h-4 text-indigo-600" />
            <h4 className="font-bold text-slate-900 text-sm">Security, Audit Trails & Access Expiry Enforcement</h4>
          </div>

          <div className="space-y-3">
            <label className="flex items-start gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100 cursor-pointer">
              <input
                type="checkbox"
                checked={autoRevokeAccess}
                onChange={(e) => setAutoRevokeAccess(e.target.checked)}
                className="mt-0.5 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <div>
                <span className="font-bold text-slate-900 block">
                  Automatic Clinician Access Expiry Upon Clinical Discharge (Requirement 23)
                </span>
                <span className="text-[11px] text-slate-500 leading-relaxed block mt-0.5">
                  Revokes ordinary active inpatient treating-doctor write access for that encounter. Preserves historical read access with mandatory audited reason logging.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100 cursor-pointer">
              <input
                type="checkbox"
                checked={requireBreakGlassJustification}
                onChange={(e) => setRequireBreakGlassJustification(e.target.checked)}
                className="mt-0.5 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <div>
                <span className="font-bold text-slate-900 block">
                  Mandatory Emergency Break-Glass Justification & Instant Admin Dispatch
                </span>
                <span className="text-[11px] text-slate-500 leading-relaxed block mt-0.5">
                  Any emergency clinical override protocol generates an un-deletable audit record and sends immediate notification to the administration desk.
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#287C73] hover:bg-[#216760] text-white font-semibold rounded-xl text-xs transition-colors shadow-xs cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Institutional Settings
          </button>
        </div>
      </form>
    </div>
  );
};
