import React, { useState, useEffect } from 'react';
import {
  Bed,
  Layers,
  Building2,
  Users,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Filter,
  Plus,
  ArrowRight,
  ShieldCheck,
  Search,
  Sparkles,
  RefreshCw,
  X,
  Stethoscope,
  HeartPulse,
  Wrench,
  Calendar,
  DollarSign
} from 'lucide-react';
import { Patient, DepartmentInfo, HospitalBed, BedStatus } from '../../types';
import { healthStore } from '../../services/healthStore';

interface RoomsAndBedsViewProps {
  patients: Patient[];
  departments: DepartmentInfo[];
  initialTab?: 'bed_map' | 'unallocated';
  onAdmitToBed?: (room: string) => void;
  onSelectPatient: (patient: Patient) => void;
  onDischargePatient: (patient: Patient) => void;
}

export const RoomsAndBedsView: React.FC<RoomsAndBedsViewProps> = ({
  patients,
  departments,
  initialTab = 'bed_map',
  onAdmitToBed,
  onSelectPatient,
  onDischargePatient
}) => {
  const [viewMode, setViewMode] = useState<'bed_map' | 'unallocated'>(initialTab);
  const [selectedWard, setSelectedWard] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | BedStatus>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBed, setSelectedBed] = useState<HospitalBed | null>(null);
  const [allocatingPatient, setAllocatingPatient] = useState<Patient | null>(null);
  const [chosenBedId, setChosenBedId] = useState<string>('');
  const [allocationError, setAllocationError] = useState<string | null>(null);

  useEffect(() => {
    setViewMode(initialTab);
  }, [initialTab]);

  // Quick action modal states
  const [reserveNotes, setReserveNotes] = useState<string>('');
  const [maintenanceNotes, setMaintenanceNotes] = useState<string>('');
  const [isReserving, setIsReserving] = useState<boolean>(false);
  const [isMaintenanceMode, setIsMaintenanceMode] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Subscribe to live beds from healthStore
  const [beds, setBeds] = useState<HospitalBed[]>(healthStore.getBeds());

  const refreshBeds = () => {
    const liveBeds = healthStore.getBeds();
    setBeds([...liveBeds]);
    if (selectedBed) {
      const updatedSelected = liveBeds.find((b) => b.id === selectedBed.id);
      if (updatedSelected) {
        setSelectedBed(updatedSelected);
      }
    }
  };

  useEffect(() => {
    refreshBeds();
    const unsubscribe = healthStore.subscribe(() => {
      refreshBeds();
    });
    return () => unsubscribe();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Canonical institutional wards sourced directly from central healthStore inventory (keyed by wardId)
  const wardSummaries = healthStore.getWardCapacitySummaries();
  const WARDS = wardSummaries.map((w) => ({
    id: w.wardId,
    name: w.wardName,
    type: w.wardType
  }));

  // Active inpatient encounters with no linked occupied bed record
  const unallocatedInpatients = healthStore.getUnallocatedInpatients();
  const allocatableBeds = beds.filter((b) => b.status === 'available' || b.status === 'reserved');

  // Metrics
  const totalBedsHospital = beds.length;
  const occupiedBedsCount = beds.filter((b) => b.status === 'occupied').length;
  const availableBedsCount = beds.filter((b) => b.status === 'available').length;
  const cleaningBedsCount = beds.filter((b) => b.status === 'cleaning').length;
  const reservedBedsCount = beds.filter((b) => b.status === 'reserved').length;
  const outOfServiceBedsCount = beds.filter((b) => b.status === 'out_of_service').length;
  const activeUsableBeds = Math.max(0, totalBedsHospital - outOfServiceBedsCount);
  const occupancyPct = totalBedsHospital > 0 ? Math.round((occupiedBedsCount / totalBedsHospital) * 100) : 0;
  const activeOccupancyPct = activeUsableBeds > 0 ? Math.round((occupiedBedsCount / activeUsableBeds) * 100) : 0;

  const formatCurrency = (val: number) => '₹' + Math.round(val).toLocaleString('en-IN');

  // Filtered beds — strictly matched by canonical wardId
  const filteredBeds = beds.filter((bed) => {
    const matchesWard = selectedWard === 'all' || bed.wardId === selectedWard;
    const matchesStatus = statusFilter === 'all' || bed.status === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      bed.id.toLowerCase().includes(q) ||
      bed.roomNumber.toLowerCase().includes(q) ||
      bed.wardName.toLowerCase().includes(q) ||
      (bed.patientName && bed.patientName.toLowerCase().includes(q)) ||
      (bed.mrn && bed.mrn.toLowerCase().includes(q)) ||
      (bed.doctorName && bed.doctorName.toLowerCase().includes(q)) ||
      (bed.diagnosis && bed.diagnosis.toLowerCase().includes(q));

    return matchesWard && matchesStatus && matchesSearch;
  });

  const handleConfirmAllocation = () => {
    if (!allocatingPatient || !chosenBedId) {
      setAllocationError('Please select an available or reserved bed.');
      return;
    }
    const res = healthStore.allocateBedToPatient(chosenBedId, allocatingPatient.id);
    if (!res.success) {
      setAllocationError(res.error || 'Could not allocate selected bed.');
      return;
    }
    showToast(`Allocated bed ${chosenBedId} to ${allocatingPatient.name}.`);
    setAllocatingPatient(null);
    setChosenBedId('');
    setAllocationError(null);
    refreshBeds();
  };

  // Action Handlers
  const handleCompleteSanitization = (bedId: string) => {
    const success = healthStore.markBedCleaned(bedId);
    if (success) {
      showToast(`Bed ${bedId} sanitized and certified available for admission.`);
      refreshBeds();
    }
  };

  const handleSetReserved = (bedId: string) => {
    const note = reserveNotes.trim() || 'Reserved for scheduled inpatient admission.';
    const success = healthStore.updateBedStatus(bedId, 'reserved', note);
    if (success) {
      showToast(`Bed ${bedId} marked as Reserved.`);
      setIsReserving(false);
      setReserveNotes('');
      refreshBeds();
    }
  };

  const handleReleaseReservation = (bedId: string) => {
    const success = healthStore.updateBedStatus(bedId, 'available');
    if (success) {
      showToast(`Reservation released. Bed ${bedId} is now available.`);
      refreshBeds();
    }
  };

  const handleSetOutOfService = (bedId: string) => {
    const reason = maintenanceNotes.trim() || 'Routine engineering maintenance / equipment inspection.';
    const success = healthStore.updateBedStatus(bedId, 'out_of_service', reason);
    if (success) {
      showToast(`Bed ${bedId} marked Out of Service.`);
      setIsMaintenanceMode(false);
      setMaintenanceNotes('');
      refreshBeds();
    }
  };

  const handleReturnToService = (bedId: string) => {
    // Send to cleaning first for infection control protocol
    const success = healthStore.updateBedStatus(bedId, 'cleaning', 'Maintenance complete. Terminal sanitization cycle required.');
    if (success) {
      showToast(`Bed ${bedId} returned from maintenance. Sent to Environmental Services for sanitization.`);
      refreshBeds();
    }
  };

  const getStatusBadge = (status: BedStatus) => {
    switch (status) {
      case 'available':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Available Clean
          </span>
        );
      case 'occupied':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-900 border border-teal-200">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-600 animate-pulse" />
            Occupied
          </span>
        );
      case 'cleaning':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
            <Sparkles className="w-3 h-3 text-amber-600 animate-spin" />
            Turnover / Cleaning
          </span>
        );
      case 'reserved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-900 border border-purple-200">
            <Clock className="w-3 h-3 text-purple-600" />
            Reserved
          </span>
        );
      case 'out_of_service':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-900 border border-rose-200">
            <Wrench className="w-3 h-3 text-rose-600" />
            Out of Service
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl text-xs font-semibold flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {toastMessage}
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Bed className="w-5 h-5 text-[#287C73]" />
                Interactive Hospital Bed Map & Ward Capacity Console
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E7F2EE] text-[#1E5E57] border border-[#CFE3DC]">
                {occupancyPct}% Operational ({occupiedBedsCount}/{totalBedsHospital})
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                {activeOccupancyPct}% Active Usable ({occupiedBedsCount}/{activeUsableBeds})
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Occupancy denominator: total operational beds ({totalBedsHospital}) includes {outOfServiceBedsCount} out-of-service bed(s). Active usable capacity excludes out-of-service beds.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setViewMode('bed_map')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'bed_map'
                    ? 'bg-[#287C73] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Bed Map ({totalBedsHospital})
              </button>
              <button
                type="button"
                onClick={() => setViewMode('unallocated')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  viewMode === 'unallocated'
                    ? 'bg-amber-600 text-white'
                    : 'text-amber-800 hover:bg-amber-50'
                }`}
              >
                <span>Awaiting Bed Allocation</span>
                <span className="tabular-nums font-bold">({unallocatedInpatients.length})</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => refreshBeds()}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              title="Refresh bed census"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Dedicated Unallocated Active Inpatient Encounters Queue */}
      {viewMode === 'unallocated' && (
        <div className="bg-white rounded-3xl border border-amber-200 shadow-xs overflow-hidden">
          <div className="p-5 bg-amber-50/70 border-b border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-amber-950 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-700" />
                Active Inpatient Encounters Requiring Bed Allocation ({unallocatedInpatients.length})
              </h4>
              <p className="text-xs text-amber-900/80 mt-0.5">
                These active admitted encounters do not currently link to an occupied bed record in the central Bed Map. Home-care and discharged patients are excluded. No beds are auto-assigned.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setViewMode('bed_map')}
              className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-semibold hover:bg-amber-100 cursor-pointer shrink-0"
            >
              View Bed Map
            </button>
          </div>

          {unallocatedInpatients.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-600">
              All active inpatient encounters are linked to valid hospital bed records.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[820px]">
                <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Patient / MRN</th>
                    <th className="py-3 px-3 font-semibold">Encounter</th>
                    <th className="py-3 px-3 font-semibold">Reported Ward / Room</th>
                    <th className="py-3 px-3 font-semibold">Admission Date</th>
                    <th className="py-3 px-3 font-semibold">Assigned Care Team</th>
                    <th className="py-3 px-3 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {unallocatedInpatients.map((pat) => (
                    <tr key={pat.id} className="hover:bg-amber-50/30 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{pat.name}</div>
                        <div className="font-mono text-xs text-slate-500">{pat.mrn}</div>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-700">{pat.currentEncounterId}</td>
                      <td className="py-3 px-3 text-slate-700">{pat.roomNumber || 'Not specified'}</td>
                      <td className="py-3 px-3 text-slate-600 tabular-nums whitespace-nowrap">
                        {pat.admissionDate?.slice(0, 10) || '—'}
                      </td>
                      <td className="py-3 px-3 text-slate-700">
                        <div>{pat.primaryDoctorName || 'Unassigned Physician'}</div>
                        <div className="text-xs text-slate-500">{pat.assignedNurseName || 'Unassigned Nurse'}</div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200 font-semibold text-xs">
                          Awaiting Bed Allocation
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setAllocatingPatient(pat);
                            setChosenBedId(allocatableBeds[0]?.id || '');
                            setAllocationError(null);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#287C73] hover:bg-[#1F655D] text-white text-xs font-semibold cursor-pointer"
                        >
                          Allocate Bed
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Allocate Bed Modal */}
      {allocatingPatient && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="allocate-bed-title"
            className="bg-white rounded-3xl p-6 max-w-lg w-full border border-slate-200 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h4 id="allocate-bed-title" className="text-base font-bold text-slate-900">
                  Allocate Hospital Bed
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  {allocatingPatient.name} ({allocatingPatient.mrn}) · Encounter {allocatingPatient.currentEncounterId}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setAllocatingPatient(null)}
                className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <label htmlFor="allocate-bed-select" className="text-xs font-semibold text-slate-700 block">
                Select Available or Reserved Bed ({allocatableBeds.length} eligible)
              </label>
              <select
                id="allocate-bed-select"
                value={chosenBedId}
                onChange={(e) => {
                  setChosenBedId(e.target.value);
                  setAllocationError(null);
                }}
                className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900"
              >
                {allocatableBeds.length === 0 && (
                  <option value="">No available or reserved beds right now</option>
                )}
                {allocatableBeds.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.wardName} — {b.roomNumber} ({b.bedNumber}) [{b.status.toUpperCase()}]
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-500">
                Only unoccupied available or reserved beds are listed to prevent duplicate occupancy or conflicting allocations. Action is logged in the audit trail.
              </p>
            </div>

            {allocationError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
                {allocationError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setAllocatingPatient(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!chosenBedId || allocatableBeds.length === 0}
                onClick={handleConfirmAllocation}
                className="px-4 py-2 rounded-xl bg-[#287C73] hover:bg-[#1F655D] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Allocation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Real-time Institutional Status Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Total Operational Beds */}
        <div
          onClick={() => {
            setStatusFilter('all');
            setSelectedWard('all');
          }}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            statusFilter === 'all'
              ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
              : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-wider block ${statusFilter === 'all' ? 'text-slate-300' : 'text-slate-400'}`}>
            Total Beds
          </span>
          <span className="text-2xl font-black mt-1 block">{totalBedsHospital}</span>
          <span className={`text-[10px] block mt-0.5 ${statusFilter === 'all' ? 'text-slate-300' : 'text-slate-500'}`}>
            7 Clinical Wards
          </span>
        </div>

        {/* Occupied */}
        <div
          onClick={() => setStatusFilter(statusFilter === 'occupied' ? 'all' : 'occupied')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            statusFilter === 'occupied'
              ? 'bg-teal-700 text-white border-teal-800 shadow-xs ring-2 ring-teal-400/30'
              : 'bg-white text-slate-900 border-slate-200 hover:border-teal-300'
          }`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-wider block ${statusFilter === 'occupied' ? 'text-teal-100' : 'text-teal-700'}`}>
            Occupied
          </span>
          <span className={`text-2xl font-black mt-1 block ${statusFilter === 'occupied' ? 'text-white' : 'text-teal-900'}`}>
            {occupiedBedsCount}
          </span>
          <span className={`text-[10px] block mt-0.5 ${statusFilter === 'occupied' ? 'text-teal-100' : 'text-teal-600'}`}>
            {occupancyPct}% of capacity
          </span>
        </div>

        {/* Available Clean */}
        <div
          onClick={() => setStatusFilter(statusFilter === 'available' ? 'all' : 'available')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            statusFilter === 'available'
              ? 'bg-emerald-700 text-white border-emerald-800 shadow-xs ring-2 ring-emerald-400/30'
              : 'bg-white text-slate-900 border-slate-200 hover:border-emerald-300'
          }`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-wider block ${statusFilter === 'available' ? 'text-emerald-100' : 'text-emerald-700'}`}>
            Available Clean
          </span>
          <span className={`text-2xl font-black mt-1 block ${statusFilter === 'available' ? 'text-white' : 'text-emerald-800'}`}>
            {availableBedsCount}
          </span>
          <span className={`text-[10px] block mt-0.5 ${statusFilter === 'available' ? 'text-emerald-100' : 'text-emerald-600'}`}>
            Ready for Intake
          </span>
        </div>

        {/* Turnover / Cleaning */}
        <div
          onClick={() => setStatusFilter(statusFilter === 'cleaning' ? 'all' : 'cleaning')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            statusFilter === 'cleaning'
              ? 'bg-amber-600 text-white border-amber-700 shadow-xs ring-2 ring-amber-400/30'
              : 'bg-white text-slate-900 border-slate-200 hover:border-amber-300'
          }`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-wider block ${statusFilter === 'cleaning' ? 'text-amber-100' : 'text-amber-700'}`}>
            In Sanitization
          </span>
          <span className={`text-2xl font-black mt-1 block ${statusFilter === 'cleaning' ? 'text-white' : 'text-amber-900'}`}>
            {cleaningBedsCount}
          </span>
          <span className={`text-[10px] block mt-0.5 ${statusFilter === 'cleaning' ? 'text-amber-100' : 'text-amber-600'}`}>
            Turnover Active
          </span>
        </div>

        {/* Reserved */}
        <div
          onClick={() => setStatusFilter(statusFilter === 'reserved' ? 'all' : 'reserved')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            statusFilter === 'reserved'
              ? 'bg-purple-700 text-white border-purple-800 shadow-xs ring-2 ring-purple-400/30'
              : 'bg-white text-slate-900 border-slate-200 hover:border-purple-300'
          }`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-wider block ${statusFilter === 'reserved' ? 'text-purple-100' : 'text-purple-700'}`}>
            Reserved
          </span>
          <span className={`text-2xl font-black mt-1 block ${statusFilter === 'reserved' ? 'text-white' : 'text-purple-900'}`}>
            {reservedBedsCount}
          </span>
          <span className={`text-[10px] block mt-0.5 ${statusFilter === 'reserved' ? 'text-purple-100' : 'text-purple-600'}`}>
            Scheduled Intake
          </span>
        </div>

        {/* Out of Service */}
        <div
          onClick={() => setStatusFilter(statusFilter === 'out_of_service' ? 'all' : 'out_of_service')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            statusFilter === 'out_of_service'
              ? 'bg-rose-700 text-white border-rose-800 shadow-xs ring-2 ring-rose-400/30'
              : 'bg-white text-slate-900 border-slate-200 hover:border-rose-300'
          }`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-wider block ${statusFilter === 'out_of_service' ? 'text-rose-100' : 'text-rose-700'}`}>
            Out of Service
          </span>
          <span className={`text-2xl font-black mt-1 block ${statusFilter === 'out_of_service' ? 'text-white' : 'text-rose-900'}`}>
            {outOfServiceBedsCount}
          </span>
          <span className={`text-[10px] block mt-0.5 ${statusFilter === 'out_of_service' ? 'text-rose-100' : 'text-rose-600'}`}>
            Maintenance
          </span>
        </div>
      </div>

      {/* Ward Occupancy Cards — strictly keyed by canonical wardId */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {wardSummaries.map((ward) => {
          const occ = ward.occupied;
          const total = ward.total;
          const pct = ward.occupancyPctTotal;
          const isSelected = selectedWard === ward.wardId;

          return (
            <div
              key={ward.wardId}
              onClick={() => {
                setViewMode('bed_map');
                setSelectedWard(isSelected ? 'all' : ward.wardId);
              }}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#E7F2EE] border-[#287C73] ring-2 ring-[#287C73]/20 shadow-xs'
                  : 'bg-white border-slate-200 hover:border-[#287C73]/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 truncate">{ward.wardName}</span>
                <span className="text-[10px] font-bold text-[#1E5E57] bg-[#E7F2EE] px-2 py-0.5 rounded-md shrink-0">
                  {ward.wardType}
                </span>
              </div>
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-lg font-black text-slate-900 tabular-nums">
                  {occ} <span className="text-xs font-medium text-slate-500">/ {total} beds</span>
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    pct >= 85
                      ? 'bg-rose-100 text-rose-800'
                      : pct >= 50
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {pct}% Full
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    pct >= 85 ? 'bg-rose-600' : pct >= 50 ? 'bg-amber-500' : 'bg-teal-600'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter and Search Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="font-semibold text-slate-700">Ward:</span>
            <select
              value={selectedWard}
              onChange={(e) => setSelectedWard(e.target.value)}
              className="p-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800"
            >
              <option value="all">All Wards & Units ({beds.length} beds)</option>
              {WARDS.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="p-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800"
            >
              <option value="all">All Statuses ({beds.length})</option>
              <option value="available">Available Clean ({availableBedsCount})</option>
              <option value="occupied">Occupied ({occupiedBedsCount})</option>
              <option value="cleaning">Turnover / Cleaning ({cleaningBedsCount})</option>
              <option value="reserved">Reserved ({reservedBedsCount})</option>
              <option value="out_of_service">Out of Service ({outOfServiceBedsCount})</option>
            </select>
          </div>
        </div>

        <div className="relative min-w-[240px] flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search bed ID, room, patient, MRN, doctor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Live Interactive Bed Map Grid */}
      <div className="space-y-6">
        {WARDS.filter((w) => selectedWard === 'all' || w.id === selectedWard).map((ward) => {
          const wardBeds = filteredBeds.filter((b) => b.wardId === ward.id);
          if (wardBeds.length === 0) return null;

          const wardOccupied = wardBeds.filter((b) => b.status === 'occupied').length;

          return (
            <div key={ward.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
                    <Bed className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">{ward.name}</h4>
                    <p className="text-[11px] text-slate-400">
                      Standard Tariff: {formatCurrency(wardBeds[0]?.ratePerDay || 4500)}/day · Showing {wardBeds.length} beds
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2.5 py-1 bg-slate-100 rounded-lg font-bold text-slate-700">
                    Occupancy: {wardOccupied} / {wardBeds.length}
                  </span>
                </div>
              </div>

              {/* Bed Tiles Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {wardBeds.map((bed) => {
                  const isSelected = selectedBed?.id === bed.id;

                  // Bed card styling by status
                  let borderBgClasses = 'border-slate-200 bg-white hover:border-indigo-300';
                  if (bed.status === 'occupied') {
                    borderBgClasses = 'border-teal-200 bg-teal-50/40 hover:border-teal-400';
                  } else if (bed.status === 'cleaning') {
                    borderBgClasses = 'border-amber-200 bg-amber-50/40 hover:border-amber-400';
                  } else if (bed.status === 'reserved') {
                    borderBgClasses = 'border-purple-200 bg-purple-50/40 hover:border-purple-400';
                  } else if (bed.status === 'out_of_service') {
                    borderBgClasses = 'border-rose-200 bg-rose-50/30 hover:border-rose-400';
                  }

                  if (isSelected) {
                    borderBgClasses += ' ring-2 ring-indigo-500 shadow-md';
                  }

                  return (
                    <div
                      key={bed.id}
                      onClick={() => setSelectedBed(bed)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2 group shadow-2xs ${borderBgClasses}`}
                    >
                      {/* Bed Top Header */}
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                          {bed.id}
                        </span>
                        {getStatusBadge(bed.status)}
                      </div>

                      {/* Room and Status Details */}
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                            {bed.roomNumber}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {formatCurrency(bed.ratePerDay)}/d
                          </span>
                        </div>

                        {bed.status === 'occupied' && (
                          <div className="mt-1">
                            <span className="font-bold text-xs text-slate-900 block truncate group-hover:text-teal-900">
                              {bed.patientName}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">
                              MRN: {bed.mrn || 'Active Encounter'}
                            </span>
                          </div>
                        )}

                        {bed.status === 'available' && (
                          <div className="text-[11px] text-emerald-700 py-1 font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                            Clean & Sanitized
                          </div>
                        )}

                        {bed.status === 'cleaning' && (
                          <div className="text-[10px] text-amber-700 py-1 font-medium truncate">
                            {bed.turnoverNotes || 'Sanitization cycle in progress'}
                          </div>
                        )}

                        {bed.status === 'reserved' && (
                          <div className="text-[10px] text-purple-700 py-1 font-medium truncate">
                            {bed.reservationNotes || 'Reserved for scheduled admission'}
                          </div>
                        )}

                        {bed.status === 'out_of_service' && (
                          <div className="text-[10px] text-rose-700 py-1 font-medium truncate">
                            {bed.maintenanceReason || 'Biomedical engineering maintenance'}
                          </div>
                        )}
                      </div>

                      {/* Footer Actions / Context */}
                      <div className="text-[10px] text-slate-500 pt-1.5 border-t border-slate-100 flex items-center justify-between">
                        {bed.status === 'occupied' ? (
                          <>
                            <span className="truncate">Dr: {bed.doctorName?.split(' ')[1] || bed.doctorName || 'Assigned'}</span>
                            <span className="font-bold text-indigo-600 group-hover:underline">Inspect →</span>
                          </>
                        ) : bed.status === 'cleaning' ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCompleteSanitization(bed.id);
                            }}
                            className="text-amber-700 hover:text-amber-900 font-bold flex items-center gap-1 hover:underline"
                          >
                            <CheckCircle2 className="w-3 h-3" /> Mark Clean
                          </button>
                        ) : bed.status === 'available' ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onAdmitToBed) onAdmitToBed(bed.roomNumber);
                            }}
                            className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 hover:underline"
                          >
                            <Plus className="w-3 h-3" /> Admit to Bed
                          </button>
                        ) : (
                          <span className="text-slate-400 font-medium">Click to manage bed</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bed Detail Inspection Modal */}
      {selectedBed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in zoom-in-95">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md font-mono text-xs font-bold bg-slate-100 text-slate-700">
                    {selectedBed.id}
                  </span>
                  {getStatusBadge(selectedBed.status)}
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  {selectedBed.roomNumber} · {selectedBed.wardName}
                </h3>
                <p className="text-xs text-slate-400">
                  Daily Room Rate: <strong className="text-slate-800">{formatCurrency(selectedBed.ratePerDay)}/day</strong>
                </p>
              </div>

              <button
                onClick={() => {
                  setSelectedBed(null);
                  setIsReserving(false);
                  setIsMaintenanceMode(false);
                }}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body - Contextual by Status */}
            {selectedBed.status === 'occupied' && (
              <div className="space-y-4">
                <div className="p-4 bg-teal-50/70 border border-teal-200 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-teal-800 block">Admitted Patient</span>
                      <h4 className="text-base font-black text-slate-900">{selectedBed.patientName}</h4>
                      <span className="font-mono text-xs text-teal-900">{selectedBed.mrn}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-teal-800 block">Encounter ID</span>
                      <span className="font-mono text-xs text-slate-700 font-semibold">{selectedBed.encounterId || 'Active'}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-teal-200/80">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Diagnosis:</span>
                      <span className="font-bold text-slate-800">{selectedBed.diagnosis || 'Post-operative Observation'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Admission Date:</span>
                      <span className="font-bold text-slate-800">
                        {selectedBed.admissionDate ? new Date(selectedBed.admissionDate).toLocaleDateString() : 'Active Inpatient'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Attending Doctor:</span>
                      <span className="font-bold text-slate-800">{selectedBed.doctorName || 'Dr. Alistair Chen'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Primary Nurse:</span>
                      <span className="font-bold text-slate-800">{selectedBed.nurseName || 'Nurse Sarah Jenkins'}</span>
                    </div>
                  </div>
                </div>

                {/* Occupied Actions */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  {selectedBed.patientId && (
                    <button
                      onClick={() => {
                        const pat = patients.find((p) => p.id === selectedBed.patientId);
                        if (pat) {
                          onSelectPatient(pat);
                          setSelectedBed(null);
                        }
                      }}
                      className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl transition-colors"
                    >
                      View Patient Record
                    </button>
                  )}

                  <button
                    onClick={() => {
                      const pat = patients.find((p) => p.id === selectedBed.patientId);
                      if (pat) {
                        onDischargePatient(pat);
                        setSelectedBed(null);
                        showToast(`Discharge initiated for ${pat.name}. Bed sent to turnover.`);
                      }
                    }}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
                  >
                    Process Inpatient Discharge
                  </button>
                </div>
              </div>
            )}

            {selectedBed.status === 'available' && (
              <div className="space-y-4">
                <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <h4 className="text-sm font-bold text-emerald-950">Bed Certified Ready for Inpatient Intake</h4>
                  </div>
                  <p className="text-xs text-emerald-800">
                    Terminal infection control and UV-C sanitization verified. Linen replaced and medical gas outlets inspected.
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Last Sanitized: {selectedBed.lastSanitizedAt ? new Date(selectedBed.lastSanitizedAt).toLocaleString() : 'Today, 08:30 AM'}
                  </p>
                </div>

                {isReserving ? (
                  <div className="p-4 bg-purple-50 rounded-2xl border border-purple-200 space-y-3">
                    <h4 className="text-xs font-bold text-purple-900">Reserve Bed for Scheduled Patient</h4>
                    <input
                      type="text"
                      placeholder="Enter reservation notes (e.g. Scheduled for elective cardiac intake at 2 PM)"
                      value={reserveNotes}
                      onChange={(e) => setReserveNotes(e.target.value)}
                      className="w-full p-2.5 bg-white border border-purple-200 rounded-xl text-xs focus:outline-hidden"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setIsReserving(false)}
                        className="px-3 py-1.5 text-xs text-slate-600 font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleSetReserved(selectedBed.id)}
                        className="px-3 py-1.5 bg-purple-600 text-white text-xs font-bold rounded-xl"
                      >
                        Confirm Reservation
                      </button>
                    </div>
                  </div>
                ) : isMaintenanceMode ? (
                  <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200 space-y-3">
                    <h4 className="text-xs font-bold text-rose-900">Take Bed Out of Service</h4>
                    <input
                      type="text"
                      placeholder="Reason for maintenance (e.g. Telemetry monitor calibration, bed motor repair)"
                      value={maintenanceNotes}
                      onChange={(e) => setMaintenanceNotes(e.target.value)}
                      className="w-full p-2.5 bg-white border border-rose-200 rounded-xl text-xs focus:outline-hidden"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setIsMaintenanceMode(false)}
                        className="px-3 py-1.5 text-xs text-slate-600 font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleSetOutOfService(selectedBed.id)}
                        className="px-3 py-1.5 bg-rose-600 text-white text-xs font-bold rounded-xl"
                      >
                        Confirm Out of Service
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsReserving(true)}
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
                      >
                        Reserve Bed
                      </button>
                      <button
                        onClick={() => setIsMaintenanceMode(true)}
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
                      >
                        Maintenance
                      </button>
                    </div>

                    <button
                      onClick={() => {
                        if (onAdmitToBed) onAdmitToBed(selectedBed.roomNumber);
                        setSelectedBed(null);
                      }}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Admit Patient to this Bed
                    </button>
                  </div>
                )}
              </div>
            )}

            {selectedBed.status === 'cleaning' && (
              <div className="space-y-4">
                <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-600" />
                    <h4 className="text-sm font-bold text-amber-950">Turnover Sanitization & Infection Control Cycle</h4>
                  </div>
                  <p className="text-xs text-amber-900">
                    {selectedBed.turnoverNotes || 'Patient recently discharged. Environmental Services protocol active: high-touch surface disinfection & terminal UV-C cycle.'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Bed cannot be assigned to another admission until sanitization is signed off.
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => handleSetOutOfService(selectedBed.id)}
                    className="px-3 py-2 text-xs text-slate-600 hover:text-slate-900 font-medium"
                  >
                    Flag for Maintenance
                  </button>

                  <button
                    onClick={() => {
                      handleCompleteSanitization(selectedBed.id);
                      setSelectedBed(null);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Complete Sanitization & Mark Clean
                  </button>
                </div>
              </div>
            )}

            {selectedBed.status === 'reserved' && (
              <div className="space-y-4">
                <div className="p-4 bg-purple-50/80 border border-purple-200 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-purple-600" />
                    <h4 className="text-sm font-bold text-purple-950">Bed Reserved for Scheduled Inpatient</h4>
                  </div>
                  <p className="text-xs text-purple-900">
                    {selectedBed.reservationNotes || 'Reserved for scheduled surgical or clinical transfer intake.'}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => {
                      handleReleaseReservation(selectedBed.id);
                      setSelectedBed(null);
                    }}
                    className="px-3 py-2 text-xs text-rose-600 hover:text-rose-800 font-bold"
                  >
                    Release Reservation
                  </button>

                  <button
                    onClick={() => {
                      if (onAdmitToBed) onAdmitToBed(selectedBed.roomNumber);
                      setSelectedBed(null);
                    }}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Admit Reserved Patient
                  </button>
                </div>
              </div>
            )}

            {selectedBed.status === 'out_of_service' && (
              <div className="space-y-4">
                <div className="p-4 bg-rose-50/80 border border-rose-200 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-rose-600" />
                    <h4 className="text-sm font-bold text-rose-950">Bed Out of Service</h4>
                  </div>
                  <p className="text-xs text-rose-900">
                    Reason: {selectedBed.maintenanceReason || 'Biomedical engineering maintenance / equipment inspection.'}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    onClick={() => {
                      handleReturnToService(selectedBed.id);
                      setSelectedBed(null);
                    }}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    Complete Maintenance & Send to Cleaning
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
