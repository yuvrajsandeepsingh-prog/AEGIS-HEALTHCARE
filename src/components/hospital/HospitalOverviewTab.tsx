import React from 'react';
import {
  Users,
  Bed,
  Stethoscope,
  HeartPulse,
  Building2,
  Calendar,
  ShieldCheck,
  TrendingUp,
  Clock,
  ArrowRight,
  AlertTriangle,
  Activity,
  CheckCircle2,
  DollarSign,
  FileCheck2,
  Plus,
  CreditCard,
  Briefcase,
  FileText,
  RotateCcw,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  TrendingDown,
  Layers
} from 'lucide-react';
import { OperationalStats, Patient, DoctorProfile, NurseProfile, AccessAuditEvent, MedicalRecordChangeEvent } from '../../types';
import { healthStore } from '../../services/healthStore';
import {
  AnimatedCounter,
  AnimatedEcgLine,
  MagneticButton,
  SpotlightCard
} from '../common/MotionPrimitives';

interface HospitalOverviewTabProps {
  stats: OperationalStats;
  patients: Patient[];
  doctors: DoctorProfile[];
  nurses: NurseProfile[];
  onNavigateTab: (tabId: string, filter?: string) => void;
  onOpenNewAdmission: () => void;
  onOpenAssignStaff: (patient?: Patient) => void;
  onOpenDischargeModal: (patient: Patient) => void;
}

export const HospitalOverviewTab: React.FC<HospitalOverviewTabProps> = ({
  stats,
  patients,
  doctors,
  nurses,
  onNavigateTab,
  onOpenNewAdmission,
  onOpenAssignStaff,
  onOpenDischargeModal
}) => {
  const financeStats = healthStore.getFinancialOverviewStats('month');
  const receipts = healthStore.getReceipts();
  const claims = healthStore.getInsuranceClaims();
  const audits = healthStore.getAccessAudits().slice(0, 6);
  const admittedPatients = patients.filter((p) => p.admissionStatus === 'admitted');
  const dischargedPatients = patients.filter((p) => p.admissionStatus === 'post_discharge');

  const pendingReceipts = receipts.filter((r) => r.reviewStatus === 'Pending Review');
  const pendingClaimsList = claims.filter((c) => c.status === 'Submitted' || c.status === 'Under Review');
  const pendingDocsCount = stats.pendingCredentialsCount;

  // Unassigned or incompletely assigned encounters
  const unassignedEncounters = admittedPatients.filter(
    (p) => !p.primaryDoctorId || !p.assignedNurseId || p.primaryDoctorId === 'usr_doc_pending'
  );

  const formatCurrency = (val: number) => '₹' + Math.round(val).toLocaleString('en-IN');

  return (
    <div className="space-y-8">
      {/* 1. Command Center Executive Header Banner */}
      <div className="bg-gradient-to-br from-[#FFFFFF] via-[#E4EDF8]/75 to-[#E7F2EE]/75 rounded-3xl p-6 md:p-8 text-[#1D1D1F] shadow-sm relative overflow-hidden border border-[#E2E8ED]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-10 w-80 h-80 rounded-full bg-[#E4EDF8]/90 blur-3xl animate-mesh-drift"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-10 w-72 h-72 rounded-full bg-[#E7F2EE]/90 blur-3xl animate-mesh-drift"
        />
        <div className="pointer-events-none absolute right-6 top-4 w-72 opacity-35 hidden lg:block">
          <AnimatedEcgLine className="w-full h-10" strokeColor="#287C73" glow={true} />
        </div>

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E7F2EE] backdrop-blur-md text-xs font-semibold text-[#287C73] mb-3 border border-[#CFE3DC]">
            <ShieldCheck className="w-4 h-4 text-[#287C73]" />
            Hospital Management Admin Command Center · Active Healthcare Operations
          </div>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-[#1D1D1F] mb-2">
            St. Jude Metropolitan Medical Center
          </h2>
          <p className="text-[#626B73] text-xs md:text-sm leading-relaxed mb-6 max-w-2xl">
            Real-time administrative operations, clinical roster balance, bed capacity, itemized patient billing, insurance receivables & regulatory access compliance.
          </p>

          {/* Header Quick Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <MagneticButton
              onClick={onOpenNewAdmission}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#287C73] hover:bg-[#1F655D] text-white font-bold rounded-xl text-xs transition-all shadow-sm"
            >
              <Bed className="w-4 h-4" />
              <span>Admit New Patient</span>
            </MagneticButton>
            <button
              onClick={() => onOpenAssignStaff()}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/90 hover:bg-[#F5F5F7] text-[#1D1D1F] font-semibold rounded-xl text-xs transition-all backdrop-blur-md border border-[#E2E8ED]"
            >
              <Briefcase className="w-4 h-4 text-[#287C73]" />
              <span>Care Team Assignment</span>
            </button>
            <button
              onClick={() => onNavigateTab('finance_overview')}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/90 hover:bg-[#F5F5F7] text-[#1D1D1F] font-semibold rounded-xl text-xs transition-all backdrop-blur-md border border-[#E2E8ED]"
            >
              <DollarSign className="w-4 h-4 text-[#287C73]" />
              <span>Finance & Collections</span>
            </button>
            <button
              onClick={() => onNavigateTab('security_audits')}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/90 hover:bg-[#F5F5F7] text-[#1D1D1F] font-semibold rounded-xl text-xs transition-all backdrop-blur-md border border-[#E2E8ED]"
            >
              <Activity className="w-4 h-4 text-[#287C73]" />
              <span>Access Audit Trail</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Prioritized "Needs Attention" Area (Part 1 § 5) */}
      <div className="bg-amber-50/70 border border-amber-200 rounded-3xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <h3 className="text-sm font-bold text-amber-950">
              Prioritized Action Center · Tasks Requiring Immediate Administration Attention
            </h3>
          </div>
          <span className="text-xs font-semibold text-amber-800">
            {pendingReceipts.length + pendingClaimsList.length + pendingDocsCount + (unassignedEncounters.length > 0 ? 1 : 0)} Action Items
          </span>
        </div>

        {/* Action Center Items or Empty State */}
        {pendingReceipts.length === 0 &&
        pendingClaimsList.length === 0 &&
        pendingDocsCount === 0 &&
        financeStats.dischargedPatientsWithUnsettledBillsCount === 0 &&
        unassignedEncounters.length === 0 ? (
          <div className="p-4 bg-white rounded-2xl border border-emerald-200 text-xs text-slate-600 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <span className="font-bold text-slate-900 block">All Administrative Tasks Up to Date</span>
              <span>No pending receipts, insurance claims, or credential renewals require immediate attention.</span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {/* Item 1: Pending Receipts */}
            {pendingReceipts.length > 0 && (
              <div
                onClick={() => onNavigateTab('finance_receipts', 'pending')}
                className="p-3.5 bg-white rounded-2xl border border-amber-200 hover:border-amber-400 cursor-pointer transition-all flex items-start justify-between group shadow-2xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">
                      Receipt Review
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {pendingReceipts[0]?.receiptNumber}
                    </span>
                  </div>
                  <p className="font-bold text-slate-900 text-xs mt-1 truncate">
                    {pendingReceipts[0]?.patientName} (₹{pendingReceipts[0]?.amount.toLocaleString()})
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {pendingReceipts.length} payment receipts awaiting finance desk sign-off
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
              </div>
            )}

            {/* Item 2: Pending Insurance Claims */}
            {pendingClaimsList.length > 0 && (
              <div
                onClick={() => onNavigateTab('finance_insurance')}
                className="p-3.5 bg-white rounded-2xl border border-blue-200 hover:border-blue-400 cursor-pointer transition-all flex items-start justify-between group shadow-2xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-blue-100 text-blue-900">
                      Insurance Adjudication
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {pendingClaimsList[0]?.claimNumber}
                    </span>
                  </div>
                  <p className="font-bold text-slate-900 text-xs mt-1 truncate">
                    {pendingClaimsList[0]?.insurerName}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {pendingClaimsList.length} claims submitted / pending TPA documentation
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
              </div>
            )}

            {/* Item 3: Staff Credential Verifications */}
            {pendingDocsCount > 0 && (
              <div
                onClick={() => onNavigateTab('credentials')}
                className="p-3.5 bg-white rounded-2xl border border-purple-200 hover:border-purple-400 cursor-pointer transition-all flex items-start justify-between group shadow-2xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-purple-100 text-purple-900">
                      Staff Compliance
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">Governance</span>
                  </div>
                  <p className="font-bold text-slate-900 text-xs mt-1 truncate">
                    {pendingDocsCount} Medical Credentials Pending
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Board certifications and state medical licenses awaiting verification
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
              </div>
            )}

            {/* Item 4: Discharged Patients with Unsettled Bills */}
            {financeStats.dischargedPatientsWithUnsettledBillsCount > 0 && (
              <div
                onClick={() => onNavigateTab('finance_patient_payments', 'discharged')}
                className="p-3.5 bg-white rounded-2xl border border-rose-200 hover:border-rose-400 cursor-pointer transition-all flex items-start justify-between group shadow-2xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-rose-100 text-rose-900">
                      Unsettled Discharge
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">Accounts</span>
                  </div>
                  <p className="font-bold text-slate-900 text-xs mt-1 truncate">
                    {financeStats.dischargedPatientsWithUnsettledBillsCount} Discharged Patients Unsettled
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {formatCurrency(financeStats.dischargedPatientsWithUnsettledBillsAmount)} outstanding balance to collect
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-rose-600 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
              </div>
            )}

            {/* Item 5: Unassigned Encounters */}
            {unassignedEncounters.length > 0 && (
              <div
                onClick={() => onOpenAssignStaff(unassignedEncounters[0])}
                className="p-3.5 bg-white rounded-2xl border border-teal-200 hover:border-teal-400 cursor-pointer transition-all flex items-start justify-between group shadow-2xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-teal-100 text-teal-900">
                      Care Team Roster
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">Roster Gap</span>
                  </div>
                  <p className="font-bold text-slate-900 text-xs mt-1 truncate">
                    {unassignedEncounters[0]?.name}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Encounter {unassignedEncounters[0]?.currentEncounterId} requires verified doctor pairing
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. Interactive Summary Cards (Part 2 § A) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#1D1D1F] flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#287C73]" />
            <span>Interactive Operational & Financial Summary Cards</span>
          </h3>
          <span className="text-xs text-slate-400">Click any card to open the corresponding page with filters applied</span>
        </div>

        {/* Row A: Clinical Operations (5 Cards) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {/* Card 1: Total Patients */}
          <SpotlightCard
            enableTilt={false}
            onClick={() => onNavigateTab('patients')}
            className="p-4 bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 hover:border-indigo-400 hover:shadow-md cursor-pointer transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500">Total Patients</span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <AnimatedCounter value={stats.totalPatients} durationMs={650} className="text-2xl font-black text-slate-900 block" />
            <span className="text-[10px] text-slate-400 block mt-1">Open Patient Directory →</span>
          </SpotlightCard>

          {/* Card 2: Current Admissions */}
          <SpotlightCard
            enableTilt={false}
            onClick={() => onNavigateTab('admissions_current')}
            className="p-4 bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 hover:border-teal-400 hover:shadow-md cursor-pointer transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500">Current Admissions</span>
              <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Bed className="w-4 h-4" />
              </div>
            </div>
            <AnimatedCounter value={stats.admittedPatients} durationMs={650} className="text-2xl font-black text-teal-800 block" />
            <span className="text-[10px] text-teal-600 block mt-1 font-semibold">{stats.bedOccupancyRate}% Bed Occupancy →</span>
          </SpotlightCard>

          {/* Card 3: Doctors */}
          <SpotlightCard
            enableTilt={false}
            onClick={() => onNavigateTab('doctors')}
            className="p-4 bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 hover:border-purple-400 hover:shadow-md cursor-pointer transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500">Doctors</span>
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Stethoscope className="w-4 h-4" />
              </div>
            </div>
            <AnimatedCounter value={stats.totalDoctors} durationMs={650} className="text-2xl font-black text-slate-900 block" />
            <span className="text-[10px] text-purple-700 block mt-1 font-semibold">{stats.verifiedDoctors} Verified · Directory →</span>
          </SpotlightCard>

          {/* Card 4: Nurses */}
          <SpotlightCard
            enableTilt={false}
            onClick={() => onNavigateTab('nurses')}
            className="p-4 bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 hover:border-rose-400 hover:shadow-md cursor-pointer transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500">Nurses</span>
              <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <HeartPulse className="w-4 h-4" />
              </div>
            </div>
            <AnimatedCounter value={stats.totalNurses} durationMs={650} className="text-2xl font-black text-slate-900 block" />
            <span className="text-[10px] text-rose-700 block mt-1 font-semibold">{stats.verifiedNurses} Verified · Roster →</span>
          </SpotlightCard>

          {/* Card 5: Departments */}
          <SpotlightCard
            enableTilt={false}
            onClick={() => onNavigateTab('departments')}
            className="p-4 bg-white/95 backdrop-blur-sm rounded-2xl border border-[#E2E8ED] hover:border-[#287C73] hover:shadow-md cursor-pointer transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#626B73]">Departments</span>
              <div className="w-8 h-8 rounded-lg bg-[#E7F2EE] text-[#287C73] flex items-center justify-center group-hover:scale-110 transition-transform">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <AnimatedCounter value={stats.totalDepartments} durationMs={650} className="text-2xl font-black text-[#1D1D1F] block" />
            <span className="text-[10px] text-[#287C73] block mt-1 font-semibold">Clinical Units & Beds →</span>
          </SpotlightCard>
        </div>

        {/* Row B: Financial & Governance Summaries (5 Cards) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {/* Card 6: Payments Received */}
          <SpotlightCard
            enableTilt={false}
            onClick={() => onNavigateTab('finance_transactions')}
            className="p-4 bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500">Payments Received</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <AnimatedCounter value={Math.round(financeStats.paymentsReceivedThisMonth)} prefix="₹" durationMs={750} className="text-xl font-black text-emerald-800 block" />
            <span className="text-[10px] text-emerald-700 block mt-1 font-semibold">Financial Transactions →</span>
          </SpotlightCard>

          {/* Card 7: Hospital Expenses */}
          <SpotlightCard
            enableTilt={false}
            onClick={() => onNavigateTab('finance_expenses')}
            className="p-4 bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 hover:border-rose-400 hover:shadow-md cursor-pointer transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500">Hospital Expenses</span>
              <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <TrendingDown className="w-4 h-4" />
              </div>
            </div>
            <AnimatedCounter value={Math.round(financeStats.hospitalExpenses)} prefix="₹" durationMs={750} className="text-xl font-black text-rose-800 block" />
            <span className="text-[10px] text-rose-700 block mt-1 font-semibold">Expenses Ledger →</span>
          </SpotlightCard>

          {/* Card 8: Outstanding Balances */}
          <SpotlightCard
            enableTilt={false}
            onClick={() => onNavigateTab('finance_patient_payments', 'unpaid')}
            className="p-4 bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 hover:border-amber-400 hover:shadow-md cursor-pointer transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500">Outstanding Balances</span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <AnimatedCounter value={Math.round(financeStats.totalOutstandingPatientBalances)} prefix="₹" durationMs={750} className="text-xl font-black text-amber-900 block" />
            <span className="text-[10px] text-amber-800 block mt-1 font-semibold">Unpaid Patient Bills →</span>
          </SpotlightCard>

          {/* Card 9: Pending Receipt Reviews */}
          <SpotlightCard
            enableTilt={false}
            onClick={() => onNavigateTab('finance_receipts', 'pending')}
            className="p-4 bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 hover:border-amber-400 hover:shadow-md cursor-pointer transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500">Pending Receipts</span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <FileCheck2 className="w-4 h-4" />
              </div>
            </div>
            <AnimatedCounter value={pendingReceipts.length} suffix=" Receipts" durationMs={650} className="text-xl font-black text-amber-900 block" />
            <span className="text-[10px] text-amber-700 block mt-1 font-semibold">Review Pending Desk →</span>
          </SpotlightCard>

          {/* Card 10: Pending Insurance Claims */}
          <SpotlightCard
            enableTilt={false}
            onClick={() => onNavigateTab('finance_insurance')}
            className="p-4 bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-md cursor-pointer transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500">Pending Claims</span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <AnimatedCounter value={pendingClaimsList.length} suffix=" Claims" durationMs={650} className="text-xl font-black text-blue-800 block" />
            <span className="text-[10px] text-blue-700 block mt-1 font-semibold">Insurance Adjudication →</span>
          </SpotlightCard>
        </div>
      </div>

      {/* 4. Quick Actions Panel (Part 2 § B) */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          <span>Hospital Administration Quick Actions</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 text-xs">
          <button
            onClick={onOpenNewAdmission}
            className="p-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-2xl text-left transition-all font-semibold text-slate-800 flex flex-col justify-between"
          >
            <Bed className="w-4 h-4 text-indigo-600 mb-2" />
            <span>Admit New Patient</span>
          </button>

          <button
            onClick={() => onOpenAssignStaff()}
            className="p-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-2xl text-left transition-all font-semibold text-slate-800 flex flex-col justify-between"
          >
            <Briefcase className="w-4 h-4 text-purple-600 mb-2" />
            <span>Assign Care Team</span>
          </button>

          <button
            onClick={() => {
              if (admittedPatients[0]) onOpenDischargeModal(admittedPatients[0]);
              else onNavigateTab('admissions_discharges');
            }}
            className="p-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-2xl text-left transition-all font-semibold text-slate-800 flex flex-col justify-between"
          >
            <CheckCircle2 className="w-4 h-4 text-teal-600 mb-2" />
            <span>Process Discharge</span>
          </button>

          <button
            onClick={() => onNavigateTab('finance_invoices')}
            className="p-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-2xl text-left transition-all font-semibold text-slate-800 flex flex-col justify-between"
          >
            <FileText className="w-4 h-4 text-blue-600 mb-2" />
            <span>Open Patient Billing</span>
          </button>

          <button
            onClick={() => onNavigateTab('finance_patient_payments')}
            className="p-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-2xl text-left transition-all font-semibold text-slate-800 flex flex-col justify-between"
          >
            <CreditCard className="w-4 h-4 text-emerald-600 mb-2" />
            <span>Record Payment</span>
          </button>

          <button
            onClick={() => onNavigateTab('finance_expenses')}
            className="p-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-2xl text-left transition-all font-semibold text-slate-800 flex flex-col justify-between"
          >
            <TrendingDown className="w-4 h-4 text-rose-600 mb-2" />
            <span>Add Expense</span>
          </button>

          <button
            onClick={() => onNavigateTab('finance_receipts', 'pending')}
            className="p-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-2xl text-left transition-all font-semibold text-slate-800 flex flex-col justify-between"
          >
            <FileCheck2 className="w-4 h-4 text-amber-600 mb-2" />
            <span>Review Receipts ({pendingReceipts.length})</span>
          </button>

          <button
            onClick={() => onNavigateTab('finance_insurance')}
            className="p-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-2xl text-left transition-all font-semibold text-slate-800 flex flex-col justify-between"
          >
            <ShieldCheck className="w-4 h-4 text-blue-600 mb-2" />
            <span>Review Claims ({pendingClaimsList.length})</span>
          </button>

          <button
            onClick={() => onNavigateTab('credentials')}
            className="p-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-2xl text-left transition-all font-semibold text-slate-800 flex flex-col justify-between"
          >
            <ShieldCheck className="w-4 h-4 text-purple-600 mb-2" />
            <span>Staff Credentials</span>
          </button>

          <button
            onClick={() => onNavigateTab('rooms_beds')}
            className="p-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-2xl text-left transition-all font-semibold text-slate-800 flex flex-col justify-between"
          >
            <Layers className="w-4 h-4 text-teal-600 mb-2" />
            <span>Bed Census Map</span>
          </button>

          <button
            onClick={() => onNavigateTab('security_audits')}
            className="p-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-2xl text-left transition-all font-semibold text-slate-800 flex flex-col justify-between"
          >
            <Activity className="w-4 h-4 text-indigo-600 mb-2" />
            <span>Access Audits</span>
          </button>

          <button
            onClick={() => onNavigateTab('admin_settings')}
            className="p-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-2xl text-left transition-all font-semibold text-slate-800 flex flex-col justify-between"
          >
            <Building2 className="w-4 h-4 text-slate-600 mb-2" />
            <span>Admin Settings</span>
          </button>
        </div>
      </div>

      {/* 5. All Admin Modules Section (Part 2 § D) */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-[#1D1D1F] uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#287C73]" />
            <span>All Admin Modules</span>
          </h3>
          <span className="text-[11px] text-slate-400">Direct shortcuts to major administrative sections</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {[
            { id: 'patients', label: 'Patient Directory', desc: `${stats.totalPatients} Patients`, icon: Users, color: 'text-blue-600 bg-blue-50/70 hover:border-blue-300' },
            { id: 'doctors', label: 'Doctor Directory', desc: `${stats.totalDoctors} Attending Doctors`, icon: Stethoscope, color: 'text-purple-600 bg-purple-50/70 hover:border-purple-300' },
            { id: 'nurses', label: 'Nurse Directory', desc: `${stats.totalNurses} Care Staff`, icon: HeartPulse, color: 'text-rose-600 bg-rose-50/70 hover:border-rose-300' },
            { id: 'departments', label: 'Departments', desc: `${stats.totalDepartments} Clinical Units`, icon: Building2, color: 'text-indigo-600 bg-indigo-50/70 hover:border-indigo-300' },
            { id: 'admissions_discharges', label: 'Admissions & Discharges', desc: `${stats.admittedPatients} Admitted`, icon: Bed, color: 'text-teal-600 bg-teal-50/70 hover:border-teal-300' },
            { id: 'rooms_beds', label: 'Rooms & Beds', desc: 'Interactive Bed Map', icon: Layers, color: 'text-cyan-600 bg-cyan-50/70 hover:border-cyan-300' },
            { id: 'finance_overview', label: 'Finance & Payments', desc: 'Financial Overview', icon: DollarSign, color: 'text-emerald-600 bg-emerald-50/70 hover:border-emerald-300' },
            { id: 'finance_insurance', label: 'Insurance & Claims', desc: `${pendingClaimsList.length} Pending Claims`, icon: ShieldCheck, color: 'text-amber-600 bg-amber-50/70 hover:border-amber-300' },
            { id: 'finance_receipts', label: 'Receipts & Refunds', desc: `${pendingReceipts.length} For Review`, icon: FileCheck2, color: 'text-violet-600 bg-violet-50/70 hover:border-violet-300' },
            { id: 'security_audits', label: 'Audit Trail', desc: 'Regulatory Logs', icon: Activity, color: 'text-slate-600 bg-slate-100 hover:border-slate-300' }
          ].map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                onClick={() => onNavigateTab(mod.id)}
                className={`p-3.5 rounded-2xl border border-slate-200 text-left transition-all hover:shadow-xs group flex flex-col justify-between ${mod.color}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Icon className="w-5 h-5" />
                  <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-slate-400" />
                </div>
                <div>
                  <span className="font-bold text-xs text-slate-900 block truncate">{mod.label}</span>
                  <span className="text-[10px] text-slate-500 block truncate mt-0.5">{mod.desc}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Two-Column Operations Overview: Bed Capacity & Financial Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ward Bed Occupancy Breakdown */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Bed className="w-4 h-4 text-teal-600" />
              <span>Ward Bed Occupancy & Capacity Monitor</span>
            </h4>
            <button
              onClick={() => onNavigateTab('rooms_beds')}
              className="text-xs text-[#287C73] font-bold hover:underline"
            >
              Full Bed Map →
            </button>
          </div>

          <div className="space-y-3 pt-1">
            {[
              { name: 'Post-Surgical Inpatient Ward 4B', occupied: admittedPatients.filter((p) => p.roomNumber.includes('Ward 4B')).length, total: 24 },
              { name: 'Pulmonary Ward 5D', occupied: admittedPatients.filter((p) => p.roomNumber.includes('Ward 5D')).length, total: 20 },
              { name: 'Intensive Care Unit (ICU)', occupied: admittedPatients.filter((p) => p.roomNumber.includes('ICU')).length, total: 12 },
              { name: 'Executive Deluxe Suites', occupied: admittedPatients.filter((p) => p.roomNumber.includes('Suite')).length, total: 8 },
              { name: 'Day-Surgery Ambulatory Pods', occupied: admittedPatients.filter((p) => p.roomNumber.includes('Ambulatory') || p.roomNumber.includes('Peachtree')).length, total: 15 }
            ].map((ward) => {
              const pct = Math.round((ward.occupied / ward.total) * 100);

              return (
                <div key={ward.name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700">{ward.name}</span>
                    <span className="font-bold text-slate-900 font-mono">
                      {ward.occupied} / {ward.total} Beds ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full transition-all ${
                        pct >= 85 ? 'bg-rose-500' : pct >= 50 ? 'bg-amber-500' : 'bg-teal-600'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Financial Flow Snapshot */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              <span>Financial Snapshot & Reconciled Cash Flow</span>
            </h4>
            <button
              onClick={() => onNavigateTab('finance_overview')}
              className="text-xs text-[#287C73] font-bold hover:underline"
            >
              Finance Module →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
            <div className="p-3 bg-emerald-50/60 rounded-2xl border border-emerald-100">
              <span className="text-[10px] text-emerald-800 font-bold uppercase block">Gross Collections in Month</span>
              <span className="font-black text-emerald-950 text-base mt-0.5 block">
                {formatCurrency(financeStats.grossPaymentsReceived)}
              </span>
              <span className="text-[10px] text-emerald-700">Patient + Insurance receipts</span>
            </div>

            <div className="p-3 bg-rose-50/60 rounded-2xl border border-rose-100">
              <span className="text-[10px] text-rose-800 font-bold uppercase block">Operating Expenses Paid</span>
              <span className="font-black text-rose-950 text-base mt-0.5 block">
                {formatCurrency(financeStats.hospitalExpenses)}
              </span>
              <span className="text-[10px] text-rose-700">Procurement & staff costs</span>
            </div>

            <div className="p-3.5 bg-gradient-to-r from-[#E7F2EE] to-[#E4EDF8] border border-[#E2E8ED] text-[#1D1D1F] rounded-2xl col-span-2 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-[#626B73] font-bold uppercase block">Net Reconciled Cash Flow</span>
                <span className="font-black text-[#287C73] text-lg mt-0.5 block">
                  {financeStats.netCashFlow >= 0 ? '+' : ''}{formatCurrency(financeStats.netCashFlow)}
                </span>
              </div>
              <span className="text-xs font-mono text-[#287C73] font-semibold px-2.5 py-1 bg-white/90 border border-[#CFE3DC] rounded-lg">
                Reconciled ✓
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 6. Recent Administrative Activity Feed (Part 1 § 6) */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#287C73]" />
            <h4 className="text-sm font-bold text-[#1D1D1F]">Recent Administrative Governance & Audit Activity</h4>
          </div>
          <button
            onClick={() => onNavigateTab('security_audits')}
            className="text-xs text-[#287C73] font-bold hover:underline"
          >
            Full Access Audit Trail →
          </button>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {audits.map((event) => (
            <div key={event.id} className="py-3 flex items-start justify-between gap-4 hover:bg-slate-50 transition-colors">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#E7F2EE] text-[#287C73] flex items-center justify-center shrink-0 mt-0.5">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{event.accessedByName}</span>
                    <span className="px-1.5 py-0.2 rounded-md text-[9px] font-bold bg-slate-100 text-slate-700">
                      {event.role}
                    </span>
                  </div>
                  <p className="text-slate-600 mt-0.5">{event.purpose}</p>
                </div>
              </div>

              <span className="text-[10px] text-slate-400 font-mono shrink-0">
                {event.accessedAt.split('T')[0]} {event.accessedAt.split('T')[1]?.substring(0, 5)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
