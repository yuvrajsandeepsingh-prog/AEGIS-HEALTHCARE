import React, { useMemo, useState } from 'react';
import { ArrowRight, BedDouble, Building2, IndianRupee, ShieldCheck, Users } from 'lucide-react';
import hospitalAtriumImg from '../../assets/images/ops_hospital_atrium_1797838401749.jpg';
import { healthStore } from '../../services/healthStore';

interface OperationsShowcaseSectionProps {
  onExploreAdmin: () => void;
}

export const OperationsShowcaseSection: React.FC<OperationsShowcaseSectionProps> = ({
  onExploreAdmin
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  // Read-only reconciled snapshot directly from the fictional demo store
  const snapshot = useMemo(() => {
    const ops = healthStore.getOperationalStats();
    const finance = healthStore.getFinancialOverviewStats('month');
    const wards = healthStore.getWardCapacitySummaries();
    const topWards = wards.slice(0, 4);

    return {
      totalBeds: ops.totalBeds,
      occupiedBeds: ops.occupiedBeds,
      availableBeds: ops.availableBeds ?? Math.max(0, ops.totalBeds - ops.occupiedBeds),
      bedOccupancyRate: ops.bedOccupancyRate,
      admittedPatients: ops.admittedPatients,
      pendingAdminActions: ops.pendingCredentialsCount + ops.pendingAdmissionsCount,
      verifiedStaff: ops.verifiedDoctors + ops.verifiedNurses,
      totalStaff: ops.totalDoctors + ops.totalNurses,
      grossCollections: finance.grossPaymentsReceived,
      outstandingBalances: finance.totalOutstandingPatientBalances,
      topWards
    };
  }, []);

  const formatINR = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);

  return (
    <section
      id="operations-showcase"
      className="relative bg-[#FFFFFF] border-b border-[#E2E8ED] py-20 sm:py-28"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Heading + Atrium Visual Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-3 text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#287C73]">
              Hospital Operations & Data Intelligence
            </p>
            <h2 className="text-3xl sm:text-[42px] font-extrabold tracking-[-0.025em] text-[#1D1D1F] leading-[1.08] [text-wrap:balance]">
              Operational clarity without spreadsheet drift.
            </h2>
            <p className="text-[15.5px] text-[#586169] leading-[1.65] max-w-[60ch]">
              The Admin Command Center brings bed capacity, staff credentials, admissions, and
              reconciled billing records into one calm operational view—synced directly with the
              same demo patient records shown in clinical portals.
            </p>
          </div>
          <div className="lg:col-span-5 flex lg:justify-end">
            <button
              type="button"
              onClick={onExploreAdmin}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-semibold shadow-[0_12px_26px_-10px_rgba(40,124,115,0.45)] transition-all cursor-pointer"
            >
              <span>Open Admin Command Center</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Full-Width Atrium Visual */}
        <div className="relative rounded-[28px] overflow-hidden border border-[#E2E8ED] bg-[#E7F2EE] shadow-[0_24px_60px_-30px_rgba(29,29,31,0.16)] aspect-[16/7] min-h-[220px]">
          {!imgFailed ? (
            <img
              src={hospitalAtriumImg}
              alt="Modern sunlit hospital atrium with calm white architectural lines and greenery"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-r from-[#E7F2EE] via-[#F5F5F7] to-[#D5E8DF]">
              <Building2 className="w-10 h-10 text-[#287C73] mb-3" />
              <p className="text-base font-bold text-[#1D1D1F]">
                Unified Hospital Operations Environment
              </p>
              <p className="text-xs text-[#586169] mt-1 max-w-md">
                Illustrative bed capacity, admissions, and financial demo snapshot.
              </p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#1D1D1F]/55 to-transparent pointer-events-none" />
          <p className="absolute left-5 bottom-4 right-5 text-xs font-medium text-white/95 flex flex-wrap items-center justify-between gap-2">
            <span>Architectural concept photo · Fictional hospital dataset</span>
            <span className="text-white/85">Read-only snapshot from demo store</span>
          </p>
        </div>

        {/* Reconciled Fictional Demo Snapshot Dashboard Preview */}
        <div className="rounded-[28px] bg-[#F5F5F7] border border-[#E2E8ED] p-6 sm:p-8 space-y-6 text-left">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8ED] pb-4">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#1D1D1F]">
                Live Snapshot · Fictional Demo Dataset
              </h3>
              <p className="text-xs text-[#586169] mt-0.5">
                Values reflect the current in-memory prototype state — illustrative demonstration
                figures only, not real hospital outcomes.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-[#287C73]">
              Simulated hospital · Not clinical metrics
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8ED] p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#586169]">
                <BedDouble className="w-4 h-4 text-[#287C73]" />
                <span>Operational Beds</span>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#1D1D1F] tabular-nums tracking-tight">
                {snapshot.totalBeds}
              </p>
              <p className="text-xs text-[#586169] tabular-nums">
                {snapshot.occupiedBeds} occupied · {snapshot.availableBeds} available (
                {snapshot.bedOccupancyRate}%)
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8ED] p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#586169]">
                <Users className="w-4 h-4 text-[#287C73]" />
                <span>Active Admissions</span>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#1D1D1F] tabular-nums tracking-tight">
                {snapshot.admittedPatients}
              </p>
              <p className="text-xs text-[#586169] tabular-nums">
                {snapshot.pendingAdminActions} pending admin actions
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8ED] p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#586169]">
                <IndianRupee className="w-4 h-4 text-[#287C73]" />
                <span>Monthly Collections</span>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#1D1D1F] tabular-nums tracking-tight">
                {formatINR(snapshot.grossCollections)}
              </p>
              <p className="text-xs text-[#586169] tabular-nums">
                {formatINR(snapshot.outstandingBalances)} patient balance due
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8ED] p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#586169]">
                <ShieldCheck className="w-4 h-4 text-[#287C73]" />
                <span>Credentialed Staff</span>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#1D1D1F] tabular-nums tracking-tight">
                {snapshot.verifiedStaff}
                <span className="text-base font-semibold text-[#586169]">
                  {' '}
                  / {snapshot.totalStaff}
                </span>
              </p>
              <p className="text-xs text-[#586169]">Doctors & nurses in demo roster</p>
            </div>
          </div>

          {/* Compact Ward Capacity Breakdown */}
          {snapshot.topWards.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              {snapshot.topWards.map((ward) => (
                <div
                  key={ward.wardId}
                  className="rounded-xl bg-[#FFFFFF] border border-[#E2E8ED] px-4 py-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1D1D1F] truncate">
                      {ward.wardName}
                    </span>
                    <span className="text-[11px] font-semibold text-[#287C73] tabular-nums shrink-0">
                      {ward.occupied}/{ward.total}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#E7F2EE] overflow-hidden">
                    <div
                      className="h-full bg-[#287C73] rounded-full transition-all"
                      style={{ width: `${Math.min(100, ward.occupancyPctTotal)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
