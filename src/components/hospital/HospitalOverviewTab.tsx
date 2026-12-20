import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bed,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  FileCheck2,
  HeartPulse,
  Layers,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Users
} from 'lucide-react';
import { DoctorProfile, NurseProfile, OperationalStats, Patient } from '../../types';
import { healthStore } from '../../services/healthStore';
import { formatClinicalDate, formatClinicalTime, formatShortClinicalDate } from '../../utils/clinicalDate';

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

type FinancePeriod = 'today' | 'week' | 'month' | 'last_month' | 'all_time';
type OpsFilter = 'all' | 'oct_2026' | 'last_7_days';

const formatINR = (val: number) => '₹' + Math.round(val).toLocaleString('en-IN');

export const HospitalOverviewTab: React.FC<HospitalOverviewTabProps> = ({
  stats,
  patients,
  doctors,
  nurses,
  onNavigateTab,
  onOpenNewAdmission,
  onOpenAssignStaff
}) => {
  const [financePeriod, setFinancePeriod] = useState<FinancePeriod>('month');
  const [opsFilter, setOpsFilter] = useState<OpsFilter>('all');

  const currentUser = healthStore.getCurrentUser();
  const hospitalName = healthStore.getHospitalName();
  const simulatedDate = healthStore.getSimulatedDate();
  const simulatedTime = healthStore.getSimulatedTime();

  const financeStats = healthStore.getFinancialOverviewStats(financePeriod);
  const receipts = healthStore.getReceipts();
  const claims = healthStore.getInsuranceClaims();
  const beds = healthStore.getBeds();
  const departments = healthStore.getDepartments();
  const audits = healthStore.getAccessAudits().slice(0, 6);

  const admittedPatients = patients.filter((p) => p.admissionStatus === 'admitted');
  const pendingReceipts = receipts.filter((r) => r.reviewStatus === 'Pending Review');
  const pendingClaims = claims.filter(
    (c) =>
      c.status === 'Submitted' ||
      c.status === 'Under Review' ||
      c.status === 'Documentation Required'
  );
  const pendingDocsCount = stats.pendingCredentialsCount;
  const unassignedEncounters = admittedPatients.filter(
    (p) => !p.primaryDoctorId || !p.assignedNurseId || p.primaryDoctorId === 'usr_doc_pending'
  );
  const unallocatedInpatientsCount = stats.inpatientsAwaitingBedAllocation ?? 0;
  const bedConflictsCount = stats.bedAssignmentConflicts ?? 0;

  // Deterministic Action Center Queue — exact sum of pending unique records across active categories
  const actionRows = useMemo(() => {
    const rows: Array<{
      id: string;
      category: string;
      recordSummary: string;
      count: number;
      ageOrDeadline: string;
      priority: 'High' | 'Medium';
      actionLabel: string;
      onReview: () => void;
    }> = [];

    if (pendingReceipts.length > 0) {
      rows.push({
        id: 'pending_receipts',
        category: 'Receipt Approval',
        recordSummary: `${pendingReceipts[0].receiptNumber} · ${pendingReceipts[0].patientName} (${formatINR(pendingReceipts[0].amount)})`,
        count: pendingReceipts.length,
        ageOrDeadline: 'Awaiting finance desk',
        priority: 'High',
        actionLabel: 'Review',
        onReview: () => onNavigateTab('finance_receipts', 'pending')
      });
    }

    if (pendingClaims.length > 0) {
      rows.push({
        id: 'pending_claims',
        category: 'Insurance Claims',
        recordSummary: `${pendingClaims[0].claimNumber} · ${pendingClaims[0].insurerName}`,
        count: pendingClaims.length,
        ageOrDeadline: 'TPA adjudication',
        priority: 'High',
        actionLabel: 'Review',
        onReview: () => onNavigateTab('finance_insurance')
      });
    }

    if (pendingDocsCount > 0) {
      rows.push({
        id: 'pending_credentials',
        category: 'Credential Verification',
        recordSummary: 'Medical licenses & board certifications awaiting approval',
        count: pendingDocsCount,
        ageOrDeadline: 'Governance queue',
        priority: 'Medium',
        actionLabel: 'Review',
        onReview: () => onNavigateTab('credentials')
      });
    }

    if (financeStats.dischargedPatientsWithUnsettledBillsCount > 0) {
      rows.push({
        id: 'unsettled_discharge',
        category: 'Unsettled Discharge',
        recordSummary: `${formatINR(financeStats.dischargedPatientsWithUnsettledBillsAmount)} outstanding balance across discharged accounts`,
        count: financeStats.dischargedPatientsWithUnsettledBillsCount,
        ageOrDeadline: 'Post-discharge ledger',
        priority: 'Medium',
        actionLabel: 'Review',
        onReview: () => onNavigateTab('finance_patient_payments', 'discharged')
      });
    }

    if (unallocatedInpatientsCount > 0) {
      rows.push({
        id: 'unallocated_inpatients',
        category: 'Bed Allocation Gap',
        recordSummary: `${unallocatedInpatientsCount} active inpatient encounters have no linked bed assignment in Bed Map`,
        count: unallocatedInpatientsCount,
        ageOrDeadline: 'Occupancy exception',
        priority: 'High',
        actionLabel: 'Review',
        onReview: () => onNavigateTab('bed_allocation')
      });
    }

    if (bedConflictsCount > 0) {
      rows.push({
        id: 'bed_conflicts',
        category: 'Bed Record Conflict',
        recordSummary: `${bedConflictsCount} occupied bed record(s) reference missing or non-active encounters`,
        count: bedConflictsCount,
        ageOrDeadline: 'Reconcile now',
        priority: 'High',
        actionLabel: 'Review',
        onReview: () => onNavigateTab('rooms_beds')
      });
    }

    if (unassignedEncounters.length > 0) {
      rows.push({
        id: 'missing_assignments',
        category: 'Missing Care Team',
        recordSummary: `${unassignedEncounters[0].name} (${unassignedEncounters[0].currentEncounterId}) missing verified pairing`,
        count: unassignedEncounters.length,
        ageOrDeadline: 'Roster assignment',
        priority: 'Medium',
        actionLabel: 'Assign',
        onReview: () => onOpenAssignStaff(unassignedEncounters[0])
      });
    }

    return rows;
  }, [
    pendingReceipts,
    pendingClaims,
    pendingDocsCount,
    financeStats.dischargedPatientsWithUnsettledBillsCount,
    financeStats.dischargedPatientsWithUnsettledBillsAmount,
    unallocatedInpatientsCount,
    bedConflictsCount,
    unassignedEncounters,
    onNavigateTab,
    onOpenAssignStaff
  ]);

  // Exact single counting rule: sum of pending record counts across visible categories
  const totalPendingActions = actionRows.reduce((sum, r) => sum + r.count, 0);

  // Total receivables = patient balances + unreceived insurance claims (distinct from cash flow)
  const totalReceivables =
    financeStats.totalOutstandingPatientBalances + financeStats.outstandingInsuranceReceivables;

  // Real ward-level breakdown from healthStore.getBeds()
  const wardBreakdown = useMemo(() => {
    const map = new Map<
      string,
      {
        wardId: string;
        wardName: string;
        occupied: number;
        reserved: number;
        cleaning: number;
        outOfService: number;
        available: number;
        total: number;
      }
    >();
    beds.forEach((b) => {
      const existing = map.get(b.wardId) || {
        wardId: b.wardId,
        wardName: b.wardName,
        occupied: 0,
        reserved: 0,
        cleaning: 0,
        outOfService: 0,
        available: 0,
        total: 0
      };
      existing.total += 1;
      if (b.status === 'occupied') existing.occupied += 1;
      else if (b.status === 'reserved') existing.reserved += 1;
      else if (b.status === 'cleaning') existing.cleaning += 1;
      else if (b.status === 'out_of_service') existing.outOfService += 1;
      else existing.available += 1;
      map.set(b.wardId, existing);
    });
    return Array.from(map.values());
  }, [beds]);

  // Real admissions & discharges grouped by date from actual encounter timestamps
  const encounterSeries = useMemo(() => {
    const simDateObj = new Date(`${simulatedDate}T12:00:00Z`);
    const sevenDaysAgo = new Date(simDateObj.getTime() - 6 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

    const bucketMap = new Map<string, { date: string; admissions: number; discharges: number }>();

    const inRange = (d?: string) => {
      if (!d) return false;
      const key = d.slice(0, 10);
      if (opsFilter === 'oct_2026') return key.startsWith(simulatedDate.slice(0, 7));
      if (opsFilter === 'last_7_days') return key >= sevenDaysAgo && key <= simulatedDate;
      return true;
    };

    patients.forEach((p) => {
      if (p.admissionDate && inRange(p.admissionDate)) {
        const key = p.admissionDate.slice(0, 10);
        const entry = bucketMap.get(key) || { date: key, admissions: 0, discharges: 0 };
        entry.admissions += 1;
        bucketMap.set(key, entry);
      }
      if (p.dischargeDate && inRange(p.dischargeDate)) {
        const key = p.dischargeDate.slice(0, 10);
        const entry = bucketMap.get(key) || { date: key, admissions: 0, discharges: 0 };
        entry.discharges += 1;
        bucketMap.set(key, entry);
      }
    });

    return Array.from(bucketMap.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-8);
  }, [patients, opsFilter, simulatedDate]);

  const maxEncounterBar = Math.max(
    1,
    ...encounterSeries.flatMap((d) => [d.admissions, d.discharges])
  );

  const periodLabel: Record<FinancePeriod, string> = {
    today: `Today (${formatShortClinicalDate(simulatedDate)})`,
    week: 'Last 7 Days',
    month: 'This Month',
    last_month: 'Last Month',
    all_time: 'All Recorded'
  };

  // Financial comparison bars (real values only)
  const finMax = Math.max(
    1,
    financeStats.grossPaymentsReceived,
    financeStats.hospitalExpenses,
    financeStats.netPatientCollections
  );

  return (
    <div className="space-y-6">
      {/* 1. Compact Admin Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-semibold text-[#1D1D1F] tracking-tight">
            {currentUser.name}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#626B73] mt-1">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#1D1D1F]">
              <Building2 className="w-3.5 h-3.5 text-[#287C73]" />
              {hospitalName}
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-[#287C73]" />
              {formatClinicalDate(simulatedDate)} · {formatClinicalTime(simulatedTime)} UTC
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E7F2EE] text-[#1E5E57] border border-[#CFE3DC] font-semibold text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#287C73]" />
              Operations Active
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenAssignStaff()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E2E8ED] bg-white hover:bg-[#F5F5F7] text-sm font-medium text-[#1D1D1F] transition-colors cursor-pointer"
          >
            <Briefcase className="w-4 h-4 text-[#287C73]" />
            <span>Assign Care Team</span>
          </button>
          <button
            type="button"
            onClick={onOpenNewAdmission}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#287C73] hover:bg-[#216760] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Patient Admission</span>
          </button>
        </div>
      </div>

      {/* 2. Six Executive KPI Cards (Zero fabricated trend percentages!) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {[
          {
            label: 'Total Registered Patients',
            value: stats.totalPatients.toLocaleString('en-IN'),
            sub: `${stats.outpatientPatients} outpt · ${stats.dischargedPatients} home care`,
            icon: Users,
            onClick: () => onNavigateTab('patients')
          },
          {
            label: 'Active Admissions',
            value: stats.admittedPatients.toLocaleString('en-IN'),
            sub: `${stats.inpatientsWithAllocatedBeds ?? 0} in beds · ${unallocatedInpatientsCount} unallocated`,
            icon: Bed,
            tone: unallocatedInpatientsCount > 0 ? ('amber' as const) : undefined,
            onClick: () => onNavigateTab('admissions_current')
          },
          {
            label: 'Bed Occupancy',
            value: `${stats.bedOccupancyRate}%`,
            sub: `${stats.occupiedBeds} of ${stats.totalBeds} beds occupied`,
            icon: Layers,
            onClick: () => onNavigateTab('rooms_beds')
          },
          {
            label: 'Total Collections',
            value: formatINR(financeStats.grossPaymentsReceived),
            sub: periodLabel[financePeriod],
            icon: DollarSign,
            onClick: () => onNavigateTab('finance_transactions')
          },
          {
            label: 'Outstanding Receivables',
            value: formatINR(totalReceivables),
            sub: `Patient + Insurance pending`,
            icon: Clock,
            onClick: () => onNavigateTab('finance_patient_payments', 'unpaid')
          },
          {
            label: 'Pending Admin Actions',
            value: totalPendingActions.toLocaleString('en-IN'),
            sub: `Across ${actionRows.length} active queues`,
            icon: ShieldAlert,
            tone: totalPendingActions > 0 ? ('amber' as const) : undefined,
            onClick: () => {
              const first = actionRows[0];
              if (first) first.onReview();
            }
          }
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className="text-left rounded-2xl border border-[#E2E8ED] bg-white p-4 hover:border-[#287C73]/50 hover:bg-[#E7F2EE]/20 transition-colors flex flex-col justify-between min-h-[120px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73]"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-medium text-[#626B73] leading-snug">
                  {card.label}
                </span>
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    card.tone === 'amber'
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-[#E7F2EE] text-[#287C73]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="mt-2.5">
                <p className="text-xl font-semibold text-[#1D1D1F] tabular-nums tracking-tight">
                  {card.value}
                </p>
                <p className="text-[11px] text-[#626B73] mt-0.5 truncate">{card.sub}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* 3. Priority Administrative Action Center (Compact Queue Rows) */}
      <section className="rounded-2xl border border-[#E2E8ED] bg-white overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E8ED] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#287C73]" />
            <h2 className="text-sm font-semibold text-[#1D1D1F]">
              Priority Administrative Action Center
            </h2>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#F5F5F7] text-[#1D1D1F] border border-[#E2E8ED] tabular-nums">
              {totalPendingActions} pending
            </span>
          </div>
          <span className="text-[11px] text-[#626B73]">
            Count = sum of pending records across listed categories
          </span>
        </div>

        {actionRows.length === 0 ? (
          <div className="px-5 py-6 flex items-center gap-2.5 text-xs text-[#626B73]">
            <CheckCircle2 className="w-4 h-4 text-[#287C73]" />
            All administrative review queues and occupancy reconciliations are clear.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F5F7] text-[#626B73] border-b border-[#E2E8ED]">
                <tr>
                  <th className="px-5 py-2.5 font-semibold whitespace-nowrap">Category</th>
                  <th className="px-3 py-2.5 font-semibold">Associated Record / Summary</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap text-right">Pending</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Queue / Window</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Priority</th>
                  <th className="px-5 py-2.5 font-semibold text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8ED]">
                {actionRows.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F5F5F7]/60 transition-colors">
                    <td className="px-5 py-3 font-semibold text-[#1D1D1F] whitespace-nowrap">
                      {row.category}
                    </td>
                    <td className="px-3 py-3 text-[#626B73] max-w-md truncate">
                      {row.recordSummary}
                    </td>
                    <td className="px-3 py-3 font-semibold text-[#1D1D1F] text-right tabular-nums">
                      {row.count}
                    </td>
                    <td className="px-3 py-3 text-[#626B73] whitespace-nowrap">
                      {row.ageOrDeadline}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                          row.priority === 'High'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {row.priority}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={row.onReview}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#287C73] hover:text-[#216760] cursor-pointer"
                      >
                        {row.actionLabel}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 4. Two-Column Hospital Operations Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* LEFT: Admissions & Discharges (strictly from recorded encounter dates) */}
        <section className="rounded-2xl border border-[#E2E8ED] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#1D1D1F]">
                Admissions & Discharges
              </h2>
              <p className="text-[11px] text-[#626B73]">
                Recorded encounter snapshot · Active inpatient census: {stats.admittedPatients}
              </p>
            </div>
            <div className="flex items-center gap-1 bg-[#F5F5F7] p-0.5 rounded-lg border border-[#E2E8ED]">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'oct_2026', label: 'Month' },
                  { id: 'last_7_days', label: '7 Days' }
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setOpsFilter(f.id)}
                  className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    opsFilter === f.id
                      ? 'bg-white text-[#1D1D1F] shadow-2xs'
                      : 'text-[#626B73] hover:text-[#1D1D1F]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-[#626B73]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#287C73]" /> Admissions
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#94A3B8]" /> Discharges
            </span>
          </div>

          {encounterSeries.length === 0 ? (
            <div className="h-44 rounded-xl border border-dashed border-[#CFD8E0] flex items-center justify-center text-xs text-[#626B73]">
              No dated admission or discharge events in the selected period.
            </div>
          ) : (
            <div className="h-44 flex items-end justify-between gap-2 pt-4 px-1 border-b border-[#E2E8ED]">
              {encounterSeries.map((day) => {
                const admH = Math.max(4, Math.round((day.admissions / maxEncounterBar) * 120));
                const disH = Math.max(4, Math.round((day.discharges / maxEncounterBar) * 120));
                return (
                  <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
                    <div className="flex items-end gap-1 h-[126px]">
                      <div
                        style={{ height: `${day.admissions > 0 ? admH : 2}px` }}
                        title={`${day.date}: ${day.admissions} admissions`}
                        className="w-3 sm:w-4 rounded-t-md bg-[#287C73] transition-all"
                      />
                      <div
                        style={{ height: `${day.discharges > 0 ? disH : 2}px` }}
                        title={`${day.date}: ${day.discharges} discharges`}
                        className="w-3 sm:w-4 rounded-t-md bg-[#94A3B8] transition-all"
                      />
                    </div>
                    <span className="text-[10px] text-[#626B73] tabular-nums truncate w-full text-center">
                      {day.date.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2.5 text-xs pt-1">
            <div className="rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] p-2.5">
              <p className="text-[11px] text-[#626B73]">Observation</p>
              <p className="font-semibold text-[#1D1D1F] tabular-nums">{stats.observationPatients}</p>
            </div>
            <div className="rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] p-2.5">
              <p className="text-[11px] text-[#626B73]">Outpatients</p>
              <p className="font-semibold text-[#1D1D1F] tabular-nums">{stats.outpatientPatients}</p>
            </div>
            <div className="rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] p-2.5">
              <p className="text-[11px] text-[#626B73]">Home Care / Disch.</p>
              <p className="font-semibold text-[#1D1D1F] tabular-nums">{stats.dischargedPatients}</p>
            </div>
          </div>
        </section>

        {/* RIGHT: Ward Capacity & Utilization (Stacked Bar from real bed records!) */}
        <section className="rounded-2xl border border-[#E2E8ED] bg-white p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#1D1D1F]">
                Ward Capacity & Utilization
              </h2>
              <p className="text-[11px] text-[#626B73]">
                {stats.occupiedBeds} occupied · {stats.availableBeds ?? 0} available · {stats.reservedBeds ?? 0} reserved · {stats.cleaningBeds ?? 0} sanitizing · {stats.outOfServiceBeds ?? 0} out of service
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('rooms_beds')}
              className="text-xs font-semibold text-[#287C73] hover:text-[#216760] whitespace-nowrap cursor-pointer"
            >
              Bed Map →
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#626B73]">
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-[#287C73]" /> Occupied</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-[#5B8DB8]" /> Reserved</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-[#D99B26]" /> Sanitizing</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-[#C85A53]" /> Out of Service</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-[#E2E8ED]" /> Available</span>
          </div>

          <div className="space-y-3">
            {wardBreakdown.map((ward) => {
              const pct = ward.total > 0 ? Math.round((ward.occupied / ward.total) * 100) : 0;
              return (
                <button
                  key={ward.wardId}
                  type="button"
                  onClick={() => onNavigateTab('rooms_beds')}
                  className="w-full text-left space-y-1 group cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-medium text-[#1D1D1F] group-hover:text-[#287C73] truncate">
                      {ward.wardName}
                    </span>
                    <span className="text-[11px] text-[#626B73] tabular-nums shrink-0">
                      {ward.occupied}/{ward.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#E2E8ED] overflow-hidden flex">
                    {ward.occupied > 0 && (
                      <div style={{ width: `${(ward.occupied / ward.total) * 100}%` }} className="bg-[#287C73]" />
                    )}
                    {ward.reserved > 0 && (
                      <div style={{ width: `${(ward.reserved / ward.total) * 100}%` }} className="bg-[#5B8DB8]" />
                    )}
                    {ward.cleaning > 0 && (
                      <div style={{ width: `${(ward.cleaning / ward.total) * 100}%` }} className="bg-[#D99B26]" />
                    )}
                    {ward.outOfService > 0 && (
                      <div style={{ width: `${(ward.outOfService / ward.total) * 100}%` }} className="bg-[#C85A53]" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {unallocatedInpatientsCount > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900 flex items-center justify-between gap-2">
              <span>
                <strong>Reconciliation Note:</strong> {unallocatedInpatientsCount} active inpatient encounters lack a linked bed record (total census: {stats.admittedPatients}).
              </span>
              <button
                type="button"
                onClick={() => onNavigateTab('bed_allocation')}
                className="font-semibold underline shrink-0 cursor-pointer"
              >
                Inspect
              </button>
            </div>
          )}
        </section>
      </div>

      {/* 5. Financial Analytics Overview */}
      <section className="rounded-2xl border border-[#E2E8ED] bg-white p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#1D1D1F]">
              Financial Analytics Overview
            </h2>
            <p className="text-[11px] text-[#626B73]">
              Reconciled cash flow reflects completed collections minus refunds and paid expenses (distinct from receivables and accounting profit).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'today', label: 'Today' },
                { id: 'week', label: 'This Week' },
                { id: 'month', label: 'This Month' },
                { id: 'last_month', label: 'Last Month' },
                { id: 'all_time', label: 'All Time' }
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setFinancePeriod(p.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  financePeriod === p.id
                    ? 'bg-[#287C73] text-white'
                    : 'bg-[#F5F5F7] text-[#626B73] hover:text-[#1D1D1F]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
          <button
            type="button"
            onClick={() => onNavigateTab('finance_patient_payments')}
            className="text-left rounded-xl border border-[#E2E8ED] bg-[#F5F5F7]/60 p-3 hover:border-[#287C73]/50 cursor-pointer"
          >
            <p className="text-[11px] text-[#626B73]">Patient Collections</p>
            <p className="text-base font-semibold text-[#1D1D1F] tabular-nums mt-1">
              {formatINR(financeStats.netPatientCollections)}
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('finance_insurance')}
            className="text-left rounded-xl border border-[#E2E8ED] bg-[#F5F5F7]/60 p-3 hover:border-[#287C73]/50 cursor-pointer"
          >
            <p className="text-[11px] text-[#626B73]">Insurance Collections</p>
            <p className="text-base font-semibold text-[#1D1D1F] tabular-nums mt-1">
              {formatINR(financeStats.insuranceReimbursementsReceived)}
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('finance_expenses')}
            className="text-left rounded-xl border border-[#E2E8ED] bg-[#F5F5F7]/60 p-3 hover:border-[#287C73]/50 cursor-pointer"
          >
            <p className="text-[11px] text-[#626B73]">Operating Expenses</p>
            <p className="text-base font-semibold text-[#1D1D1F] tabular-nums mt-1">
              {formatINR(financeStats.hospitalExpenses)}
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('finance_invoices')}
            className="text-left rounded-xl border border-[#E2E8ED] bg-[#F5F5F7]/60 p-3 hover:border-[#287C73]/50 cursor-pointer"
          >
            <p className="text-[11px] text-[#626B73]">Outstanding Receivables</p>
            <p className="text-base font-semibold text-[#1D1D1F] tabular-nums mt-1">
              {formatINR(totalReceivables)}
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('finance_receipts')}
            className="text-left rounded-xl border border-[#E2E8ED] bg-[#F5F5F7]/60 p-3 hover:border-[#287C73]/50 cursor-pointer"
          >
            <p className="text-[11px] text-[#626B73]">Pending Refunds</p>
            <p className="text-base font-semibold text-[#1D1D1F] tabular-nums mt-1">
              {formatINR(financeStats.pendingRefundsAmount)}
            </p>
            <p className="text-[10px] text-[#626B73]">{financeStats.pendingRefundsCount} request(s)</p>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('finance_reconciliation')}
            className="text-left rounded-xl border border-[#CFE3DC] bg-[#E7F2EE]/75 p-3 hover:border-[#287C73] cursor-pointer"
          >
            <p className="text-[11px] text-[#1E5E57] font-medium">Net Reconciled Cash Flow</p>
            <p className="text-base font-semibold text-[#1E5E57] tabular-nums mt-1">
              {financeStats.netCashFlow >= 0 ? '+' : ''}
              {formatINR(financeStats.netCashFlow)}
            </p>
          </button>
        </div>

        {/* Simple Collections vs Expenses Visual Bar Comparison */}
        <div className="pt-2 space-y-2.5 text-xs">
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-[#626B73]">Gross Collections ({periodLabel[financePeriod]})</span>
              <span className="font-semibold text-[#1D1D1F] tabular-nums">
                {formatINR(financeStats.grossPaymentsReceived)}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#F5F5F7] overflow-hidden">
              <div
                style={{ width: `${Math.round((financeStats.grossPaymentsReceived / finMax) * 100)}%` }}
                className="h-full bg-[#287C73] rounded-full"
              />
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-[#626B73]">Paid Operating Expenses ({periodLabel[financePeriod]})</span>
              <span className="font-semibold text-[#1D1D1F] tabular-nums">
                {formatINR(financeStats.hospitalExpenses)}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#F5F5F7] overflow-hidden">
              <div
                style={{ width: `${Math.round((financeStats.hospitalExpenses / finMax) * 100)}%` }}
                className="h-full bg-[#64748B] rounded-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6. Staff & Departmental Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('doctors')}
          className="text-left rounded-2xl border border-[#E2E8ED] bg-white p-5 hover:border-[#287C73]/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#626B73]">Doctors</span>
            <Stethoscope className="w-4 h-4 text-[#287C73]" />
          </div>
          <p className="text-2xl font-semibold text-[#1D1D1F] tabular-nums mt-2">
            {doctors.length}
          </p>
          <p className="text-xs text-[#626B73] mt-1">
            {stats.verifiedDoctors} verified credentials · Open Directory →
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('nurses')}
          className="text-left rounded-2xl border border-[#E2E8ED] bg-white p-5 hover:border-[#287C73]/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#626B73]">Nurses & Care Staff</span>
            <HeartPulse className="w-4 h-4 text-[#287C73]" />
          </div>
          <p className="text-2xl font-semibold text-[#1D1D1F] tabular-nums mt-2">
            {nurses.length}
          </p>
          <p className="text-xs text-[#626B73] mt-1">
            {stats.verifiedNurses} verified credentials · Open Directory →
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('departments')}
          className="text-left rounded-2xl border border-[#E2E8ED] bg-white p-5 hover:border-[#287C73]/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#626B73]">Clinical Departments</span>
            <Building2 className="w-4 h-4 text-[#287C73]" />
          </div>
          <p className="text-2xl font-semibold text-[#1D1D1F] tabular-nums mt-2">
            {departments.length}
          </p>
          <p className="text-xs text-[#626B73] mt-1">
            View unit capacity & staffing →
          </p>
        </button>
      </section>

      {/* 7. Recent Administrative Activity */}
      <section className="rounded-2xl border border-[#E2E8ED] bg-white overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E8ED] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#287C73]" />
            <h2 className="text-sm font-semibold text-[#1D1D1F]">
              Recent Administrative Activity
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('security_audits')}
            className="text-xs font-semibold text-[#287C73] hover:text-[#216760] cursor-pointer"
          >
            Full Audit Trail →
          </button>
        </div>

        <div className="divide-y divide-[#E2E8ED]">
          {audits.map((event) => (
            <div
              key={event.id}
              className="px-5 py-3 flex items-start justify-between gap-4 text-xs hover:bg-[#F5F5F7]/50"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-[#E7F2EE] text-[#287C73] flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-[#1D1D1F]">{event.accessedByName}</span>
                    <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-[#F5F5F7] text-[#626B73] border border-[#E2E8ED]">
                      {event.role}
                    </span>
                  </div>
                  <p className="text-[#626B73] mt-0.5 truncate">{event.purpose}</p>
                </div>
              </div>
              <span className="text-[11px] text-[#626B73] tabular-nums shrink-0 whitespace-nowrap">
                {formatShortClinicalDate(event.accessedAt)} · {formatClinicalTime(event.accessedAt)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
