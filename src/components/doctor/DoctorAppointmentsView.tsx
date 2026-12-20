import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Search,
  Filter,
  Users,
  Eye,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Building2,
  ChevronRight,
  PlusCircle,
  X,
  RefreshCw,
  FileText,
  User,
  ArrowUpDown
} from 'lucide-react';
import { Patient, Appointment } from '../../types';
import { healthStore } from '../../services/healthStore';
import { formatShortClinicalDate } from '../../utils/clinicalDate';

interface DoctorAppointmentsViewProps {
  patients: Patient[];
  onSelectPatient: (patientId: string, tab?: string) => void;
}

export type AppointmentFilterType =
  | 'all'
  | 'pending'
  | 'confirmed'
  | 'today'
  | 'upcoming'
  | 'completed'
  | 'cancelled';

export const DoctorAppointmentsView: React.FC<DoctorAppointmentsViewProps> = ({
  patients,
  onSelectPatient
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<AppointmentFilterType>('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Modals & Action States
  const [selectedAppointmentModal, setSelectedAppointmentModal] = useState<Appointment | null>(null);
  const [declineModalAppt, setDeclineModalAppt] = useState<Appointment | null>(null);
  const [declineReason, setDeclineReason] = useState('');

  const doctor = healthStore.getCurrentUser();
  const doctorAppointments = healthStore.getDoctorAppointments(doctor.id);
  const todayStr = healthStore.getSimulatedDate();

  const [rescheduleModalAppt, setRescheduleModalAppt] = useState<Appointment | null>(null);
  const [newRescheduleDate, setNewRescheduleDate] = useState(todayStr);
  const [newRescheduleTime, setNewRescheduleTime] = useState('10:00 AM');
  const [rescheduleNotes, setRescheduleNotes] = useState('');

  // Summary Metrics (Clearly defined, mutually exclusive/distinct rules)
  const totalCount = doctorAppointments.length;
  const pendingCount = doctorAppointments.filter((a) => a.status === 'pending' || a.status === 'requested').length;
  const confirmedCount = doctorAppointments.filter((a) => a.status === 'scheduled' || a.status === 'confirmed').length;
  const todayCount = doctorAppointments.filter((a) => a.date === todayStr).length;

  // Filter Logic
  const filteredAppointments = doctorAppointments.filter((appt) => {
    // Filter Type
    if (filterType === 'pending') {
      if (appt.status !== 'pending' && appt.status !== 'requested') return false;
    } else if (filterType === 'confirmed') {
      if (appt.status !== 'scheduled' && appt.status !== 'confirmed') return false;
    } else if (filterType === 'today') {
      if (appt.date !== todayStr) return false;
    } else if (filterType === 'upcoming') {
      if (appt.date <= todayStr) return false;
    } else if (filterType === 'completed') {
      if (appt.status !== 'completed') return false;
    } else if (filterType === 'cancelled') {
      if (appt.status !== 'declined' && appt.status !== 'cancelled') return false;
    }

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const patient = patients.find((p) => p.id === appt.patientId);
      const nameMatch = patient ? patient.name.toLowerCase().includes(q) : false;
      const mrnMatch = patient ? patient.mrn.toLowerCase().includes(q) : false;
      const notesMatch = (appt.notes || '').toLowerCase().includes(q);
      const hospitalMatch = (appt.hospital || '').toLowerCase().includes(q);
      return nameMatch || mrnMatch || notesMatch || hospitalMatch;
    }

    return true;
  });

  // Sort logic by appointment date
  const sortedAppointments = [...filteredAppointments].sort((a, b) => {
    if (sortOrder === 'asc') {
      return a.date.localeCompare(b.date);
    } else {
      return b.date.localeCompare(a.date);
    }
  });

  // Action Handlers
  const handleConfirmAppointment = (apptId: string) => {
    healthStore.updateAppointmentStatus(apptId, 'scheduled');
    if (selectedAppointmentModal?.id === apptId) {
      setSelectedAppointmentModal(null);
    }
  };

  const handleDeclineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!declineModalAppt) return;
    healthStore.updateAppointmentStatus(
      declineModalAppt.id,
      'declined',
      declineReason || 'Schedule conflict during attending surgeon operating hours.'
    );
    setDeclineModalAppt(null);
    setDeclineReason('');
    setSelectedAppointmentModal(null);
  };

  const handleRescheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleModalAppt) return;
    healthStore.rescheduleAppointment(
      rescheduleModalAppt.id,
      newRescheduleDate,
      newRescheduleTime,
      rescheduleNotes || 'Rescheduled per attending doctor clinical availability.'
    );
    setRescheduleModalAppt(null);
    setRescheduleNotes('');
    setSelectedAppointmentModal(null);
  };

  const handleMarkCompleted = (apptId: string) => {
    healthStore.updateAppointmentStatus(apptId, 'completed', undefined, 'Consultation completed successfully.');
    if (selectedAppointmentModal?.id === apptId) {
      setSelectedAppointmentModal(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-white p-6 rounded-[20px] border border-[#E2E8ED] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E7F2EE] border border-[#CFE3DC] flex items-center justify-center text-[#287C73] shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#1D1D1F] tracking-tight">
                Appointments & Consultation Management
              </h2>
              <p className="text-xs text-[#626B73] mt-0.5">
                Manage surgical consultations, post-discharge wound checks, and inpatient check-ins for {doctor.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5F5F7] hover:bg-[#E7F2EE] text-[#1D1D1F] text-xs font-semibold border border-[#E2E8ED] transition-colors cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-[#287C73]" />
              <span>Sort: Date ({sortOrder.toUpperCase()})</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Top Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Appointments */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-1.5 hover:border-indigo-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Total Appointments
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#E7F2EE] border border-[#CFE3DC] flex items-center justify-center text-[#287C73]">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono tabular-nums">
              {totalCount}
            </span>
            <span className="text-xs text-slate-500">records</span>
          </div>
          <p className="text-[11px] text-slate-500">Total doctor appointment records</p>
        </div>

        {/* Pending Requests */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-1.5 hover:border-amber-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Pending Requests
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono tabular-nums">
              {pendingCount}
            </span>
            <span className="text-xs text-amber-700 font-semibold">Requires Confirmation</span>
          </div>
          <p className="text-[11px] text-slate-500">New patient booking requests</p>
        </div>

        {/* Confirmed Appointments */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-1.5 hover:border-emerald-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Confirmed Appointments
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono tabular-nums">
              {confirmedCount}
            </span>
            <span className="text-xs text-emerald-700 font-semibold">Scheduled</span>
          </div>
          <p className="text-[11px] text-slate-500">Confirmed clinical consultations</p>
        </div>

        {/* Today's Appointments */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-1.5 hover:border-teal-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Today's Schedule
            </span>
            <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono tabular-nums">
              {todayCount}
            </span>
            <span className="text-xs text-teal-800 font-semibold">{formatShortClinicalDate(todayStr)}</span>
          </div>
          <p className="text-[11px] text-slate-500">Appointments scheduled for today</p>
        </div>
      </div>

      {/* 3. Search and Reversible Filter Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by patient name, MRN, notes, or facility..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>

          <div className="text-xs text-slate-500">
            Showing <strong className="text-slate-900">{sortedAppointments.length}</strong> of {totalCount} records
          </div>
        </div>

        {/* Reversible Filter Pills */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs overflow-x-auto pt-1">
          {(
            [
              { id: 'all', label: `All (${totalCount})` },
              { id: 'pending', label: `Pending (${pendingCount})` },
              { id: 'confirmed', label: `Confirmed (${confirmedCount})` },
              { id: 'today', label: `Today (${todayCount})` },
              { id: 'upcoming', label: 'Upcoming' },
              { id: 'completed', label: 'Completed' },
              { id: 'cancelled', label: 'Declined/Cancelled' }
            ] as const
          ).map((filterItem) => (
            <button
              key={filterItem.id}
              onClick={() => setFilterType(filterItem.id)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all shrink-0 ${
                filterType === filterItem.id
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {filterItem.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Desktop Table View & Mobile Responsive Cards */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        {/* Desktop Table (md+) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 text-slate-600 border-b border-slate-200 font-bold tracking-tight">
                <th className="py-3.5 px-4">Patient & MRN</th>
                <th className="py-3.5 px-4">Date & Time</th>
                <th className="py-3.5 px-4">Visit Reason / Type</th>
                <th className="py-3.5 px-4">Facility / Setting</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedAppointments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    <p className="font-semibold text-slate-700">No appointments match the selected filter</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Try clearing search parameters or switching filter pills above.
                    </p>
                  </td>
                </tr>
              ) : (
                sortedAppointments.map((appt) => {
                  const patient = patients.find((p) => p.id === appt.patientId);
                  const isPending = appt.status === 'pending' || appt.status === 'requested';
                  const isConfirmed = appt.status === 'scheduled' || appt.status === 'confirmed';
                  const isCompleted = appt.status === 'completed';
                  const isDeclined = appt.status === 'declined' || appt.status === 'cancelled';

                  return (
                    <tr
                      key={appt.id}
                      onClick={() => setSelectedAppointmentModal(appt)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      {/* Patient Name & MRN */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 flex items-center justify-center font-bold text-xs shrink-0">
                            {patient ? patient.name.split(' ').map((n) => n[0]).join('') : 'PT'}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block hover:text-[#287C73] transition-colors">
                              {patient ? patient.name : 'Patient Record'}
                            </span>
                            <span className="text-[11px] font-mono text-slate-500">
                              MRN: {patient ? patient.mrn : 'N/A'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Date & Time */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-900 block font-mono">{appt.date}</span>
                          <span className="text-[11px] text-[#287C73] font-semibold bg-[#E7F2EE] px-2 py-0.5 rounded border border-[#CFE3DC] inline-block">
                            {appt.time}
                          </span>
                        </div>
                      </td>

                      {/* Visit Reason / Type */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <p className="font-semibold text-slate-900 line-clamp-1">{appt.notes || 'Routine Follow-up'}</p>
                        <p className="text-[11px] text-slate-500 capitalize">{appt.type.replace(/_/g, ' ')}</p>
                      </td>

                      {/* Facility */}
                      <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                        {appt.hospital}
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                            isPending
                              ? 'bg-amber-100 text-amber-900 border-amber-300'
                              : isConfirmed
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : isCompleted
                              ? 'bg-slate-100 text-slate-700 border-slate-200'
                              : 'bg-rose-100 text-rose-800 border-rose-200'
                          }`}
                        >
                          {isPending && <Clock className="w-3 h-3 text-amber-600 shrink-0" />}
                          {isConfirmed && <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />}
                          <span>{appt.status.toUpperCase()}</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          {isPending && (
                            <>
                              <button
                                onClick={() => handleConfirmAppointment(appt.id)}
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-2xs"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => setDeclineModalAppt(appt)}
                                className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-semibold border border-rose-200"
                              >
                                Decline
                              </button>
                            </>
                          )}

                          {isConfirmed && (
                            <>
                              <button
                                onClick={() => handleMarkCompleted(appt.id)}
                                className="px-2.5 py-1 bg-teal-50 hover:bg-teal-100 text-teal-800 rounded-lg text-xs font-semibold border border-teal-200"
                              >
                                Mark Complete
                              </button>
                              <button
                                onClick={() => setRescheduleModalAppt(appt)}
                                className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium"
                              >
                                Reschedule
                              </button>
                            </>
                          )}

                          <button
                            onClick={() => setSelectedAppointmentModal(appt)}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-lg border border-slate-200"
                          >
                            Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Viewport Cards (md:hidden) */}
        <div className="block md:hidden p-4 space-y-3">
          {sortedAppointments.map((appt) => {
            const patient = patients.find((p) => p.id === appt.patientId);
            const isPending = appt.status === 'pending' || appt.status === 'requested';

            return (
              <div
                key={appt.id}
                onClick={() => setSelectedAppointmentModal(appt)}
                className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5 text-xs shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{patient ? patient.name : 'Patient Record'}</h4>
                    <p className="text-[11px] font-mono text-slate-500">MRN: {patient ? patient.mrn : 'N/A'}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      isPending ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {appt.status}
                  </span>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/80 text-[11px] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{appt.date} at {appt.time}</span>
                    <span className="text-slate-500 capitalize">{appt.type.replace(/_/g, ' ')}</span>
                  </div>
                  <p className="text-slate-600 leading-snug">{appt.notes}</p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                  {isPending && (
                    <button
                      onClick={() => handleConfirmAppointment(appt.id)}
                      className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold shadow-2xs"
                    >
                      Confirm
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedAppointmentModal(appt)}
                    className="px-3 py-1.5 bg-[#287C73] hover:bg-[#1F655D] text-white rounded-lg text-xs font-semibold shadow-2xs"
                  >
                    View Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* MODAL 1: APPOINTMENT DETAIL VIEW */}
      {selectedAppointmentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200 animate-in fade-in">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#E7F2EE] text-[#287C73] border border-[#CFE3DC]">
                  APPOINTMENT DETAILS
                </span>
                <h3 className="font-bold text-slate-900 text-base mt-1">
                  Consultation for {patients.find((p) => p.id === selectedAppointmentModal.patientId)?.name || 'Patient'}
                </h3>
              </div>
              <button
                onClick={() => setSelectedAppointmentModal(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Scheduled Date & Time</span>
                  <span className="font-bold text-slate-900">{selectedAppointmentModal.date} at {selectedAppointmentModal.time}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Status</span>
                  <span className="font-bold text-emerald-800 uppercase">{selectedAppointmentModal.status}</span>
                </div>
                <div className="col-span-2 pt-1 border-t border-slate-200/60">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Location / Hospital</span>
                  <span className="font-semibold text-slate-800">{selectedAppointmentModal.hospital}</span>
                </div>
              </div>

              <div className="space-y-1">
                <span className="font-bold text-slate-800 block text-xs">Reason for Visit & Clinical Notes:</span>
                <p className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700 leading-relaxed">
                  {selectedAppointmentModal.notes}
                </p>
              </div>

              {selectedAppointmentModal.declineReason && (
                <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-rose-900 space-y-1">
                  <strong className="block text-[10px] uppercase font-bold">Decline Reason Documented:</strong>
                  <p>{selectedAppointmentModal.declineReason}</p>
                </div>
              )}

              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <button
                  onClick={() => {
                    const pid = selectedAppointmentModal.patientId;
                    setSelectedAppointmentModal(null);
                    onSelectPatient(pid, 'overview');
                  }}
                  className="px-4 py-2 bg-[#287C73] hover:bg-[#1F655D] text-white font-semibold rounded-xl text-xs shadow-2xs flex items-center gap-1.5"
                >
                  <FileText className="w-4 h-4" />
                  <span>Open Full Patient Chart</span>
                </button>

                <button
                  onClick={() => setSelectedAppointmentModal(null)}
                  className="px-3 py-2 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: DECLINE REQUEST MODAL */}
      {declineModalAppt && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 animate-in fade-in">
            <h3 className="font-bold text-slate-900 text-sm">
              Decline Appointment Request
            </h3>
            <p className="text-xs text-slate-600">
              Specify a clinical or scheduling reason for declining this request. The patient will receive a notification.
            </p>

            <form onSubmit={handleDeclineSubmit} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-800">Decline Reason:</label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Schedule conflict during attending operating hours; please book next available clinic slot."
                  value={declineReason}
                  onChange={(e) => setDeclineReason(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeclineModalAppt(null)}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl shadow-xs"
                >
                  Decline Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: RESCHEDULE MODAL */}
      {rescheduleModalAppt && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 animate-in fade-in">
            <h3 className="font-bold text-slate-900 text-sm">
              Reschedule Appointment
            </h3>
            <p className="text-xs text-slate-600">
              Propose a new consultation date and time for {patients.find((p) => p.id === rescheduleModalAppt.patientId)?.name || 'Patient'}.
            </p>

            <form onSubmit={handleRescheduleSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-800">New Date:</label>
                  <input
                    type="date"
                    required
                    value={newRescheduleDate}
                    onChange={(e) => setNewRescheduleDate(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-800">New Time:</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 10:00 AM"
                    value={newRescheduleTime}
                    onChange={(e) => setNewRescheduleTime(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-800">Reschedule Notes:</label>
                <textarea
                  rows={2}
                  placeholder="Reason for reschedule..."
                  value={rescheduleNotes}
                  onChange={(e) => setRescheduleNotes(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRescheduleModalAppt(null)}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#287C73] hover:bg-[#1F655D] text-white font-semibold rounded-xl shadow-xs"
                >
                  Save & Reschedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
