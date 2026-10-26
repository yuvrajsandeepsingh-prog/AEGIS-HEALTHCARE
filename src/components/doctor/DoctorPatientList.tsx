import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Users,
  Eye,
  Stethoscope,
  Activity,
  Pill,
  FileText,
  Calendar,
  Clock,
  ShieldAlert,
  ChevronRight,
  Building2,
  CheckCircle2,
  UserCheck,
  MessageSquare,
  AlertCircle,
  Send,
  History,
  Sparkles,
  Menu,
  X,
  ExternalLink,
  ShieldCheck,
  UserPlus,
  PlusCircle,
  XCircle,
  RotateCcw
} from 'lucide-react';
import { Patient, CareTask, PrescriptionMedication, MedicalReport, NurseProfile, DoctorProfile } from '../../types';
import { healthStore } from '../../services/healthStore';
import { PatientConditionOverview, getPatientConditionOverview } from './PatientConditionOverview';
import { SmartCareTimeline } from '../patient/SmartCareTimeline';
import { MedicationThumbnail } from '../common/MedicationThumbnail';
import { DoctorCreatePrescriptionModal } from './DoctorCreatePrescriptionModal';

interface DoctorPatientListProps {
  patients: Patient[];
  selectedPatientId: string;
  onSelectPatient: (patientId: string, tab?: 'overview' | 'meds' | 'reports') => void;
  onOpenAssignTaskModal?: (patient: Patient) => void;
}

export const DoctorPatientList: React.FC<DoctorPatientListProps> = ({
  patients,
  selectedPatientId: initialSelectedId,
  onSelectPatient,
  onOpenAssignTaskModal
}) => {
  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    initialSelectedId || patients[0]?.id || 'pat_david_vance'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'care_team' | 'meds' | 'reports' | 'messages' | 'history'>('overview');

  // Care Team Assignment Form State
  const [selectedNurseId, setSelectedNurseId] = useState<string>('usr_nur_rostova');
  const [assignmentReason, setAssignmentReason] = useState<string>('');
  const [assignmentSuccessMsg, setAssignmentSuccessMsg] = useState<string | null>(null);

  // Prescription Modal & Success State
  const [showCreateRxModal, setShowCreateRxModal] = useState(false);
  const [rxSuccessMsg, setRxSuccessMsg] = useState<string | null>(null);

  // Follow-up messaging reply state
  const [replyText, setReplyText] = useState('');

  // Mobile drawer state for patient roster list
  const [showMobileRoster, setShowMobileRoster] = useState(false);

  // Selected report modal view state
  const [selectedReportToView, setSelectedReportToView] = useState<MedicalReport | null>(null);

  // Keep selectedPatientId synchronized
  useEffect(() => {
    if (patients.length > 0 && !patients.some((p) => p.id === selectedPatientId)) {
      setSelectedPatientId(patients[0].id);
    }
  }, [patients, selectedPatientId]);

  const activePatient = patients.find((p) => p.id === selectedPatientId) || patients[0] || healthStore.getSelectedPatient();
  const doctor = healthStore.getCurrentUser();

  // Load nurses directory for Care Team assignment
  const nursesDirectory = healthStore.getNurses();

  // Selected patient data
  const meds = healthStore.getMedications(activePatient.id);
  const activeMeds = meds.filter((m) => m.status === 'active');
  const discontinuedMeds = meds.filter((m) => m.status === 'discontinued');

  const reports = healthStore.getReports(activePatient.id);
  const careTasks = healthStore.getCareTasks(activePatient.id);
  const appointments = healthStore.getAppointments(activePatient.id);
  const messages = healthStore.getPatientMessages(activePatient.id);
  const recordChanges = healthStore.getRecordChanges(activePatient.id);
  const unreadCount = healthStore.getUnreadMessageCount(activePatient.id);
  const overviewData = getPatientConditionOverview(activePatient, meds, reports, careTasks);
  const nextAppt = appointments.find((a) => a.status === 'scheduled' || a.status === 'confirmed');

  // Filter left-side patient navigation list
  const filteredRosterPatients = patients.filter((patient) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const nameMatch = patient.name.toLowerCase().includes(q);
      const mrnMatch = patient.mrn.toLowerCase().includes(q);
      const diagMatch = (patient.diagnosis || '').toLowerCase().includes(q);
      return nameMatch || mrnMatch || diagMatch;
    }
    return true;
  });

  const handlePatientSelect = (id: string) => {
    setSelectedPatientId(id);
    healthStore.setSelectedPatientId(id);
    setShowMobileRoster(false);
    setAssignmentSuccessMsg(null);
    setRxSuccessMsg(null);
  };

  const handleCareTeamAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNurseId || !activePatient) return;

    const chosenNurse = nursesDirectory.find((n) => n.id === selectedNurseId);
    if (!chosenNurse) return;

    const success = healthStore.assignStaffToPatient(
      activePatient.id,
      activePatient.primaryDoctorId || 'usr_doc_chen',
      selectedNurseId,
      assignmentReason || 'Updated via Doctor Patient Workspace Care Team module'
    );

    if (success) {
      setAssignmentSuccessMsg(`Successfully assigned ${chosenNurse.name} as Assigned Nurse for ${activePatient.name}.`);
      setAssignmentReason('');
      setTimeout(() => setAssignmentSuccessMsg(null), 5000);
    }
  };

  const handleDiscontinueMed = (medId: string, medName: string) => {
    const ok = healthStore.discontinueMedication(medId, `Discontinued by attending physician ${doctor.name}`);
    if (ok) {
      setRxSuccessMsg(`Prescription for ${medName} has been discontinued. The status is immediately updated in patient and doctor records.`);
      setTimeout(() => setRxSuccessMsg(null), 6000);
    }
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activePatient) return;

    healthStore.sendDoctorReply(activePatient.id, replyText);
    setReplyText('');
  };

  // Vitals representation
  let vitalsText = 'BP 120/80 · HR 72 · 98.6°F';
  if (activePatient.id === 'pat_david_vance') vitalsText = 'BP 124/78 · HR 72 · 98.4°F';
  if (activePatient.id === 'pat_elena_garza') vitalsText = 'BP 132/84 · HR 88 · 99.8°F';
  if (activePatient.id === 'pat_robert_chen') vitalsText = 'BP 138/86 · HR 76 · 98.8°F';
  if (activePatient.id === 'pat_rachel_maddox') vitalsText = 'BP 118/74 · HR 82 · 98.6°F';
  if (activePatient.id === 'pat_zoe_kravitz') vitalsText = 'BP 116/72 · HR 68 · 98.2°F';

  return (
    <div className="space-y-4">
      {/* Workspace Header Bar & Mobile Roster Drawer Toggle */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-2xs shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span>My Assigned Patients Workspace</span>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 text-xs font-bold border border-indigo-200">
                {patients.length} Active Patients
              </span>
            </h2>
            <p className="text-xs text-slate-500">
              Persistent clinical workspace for reviewing patient charts, diagnostic records, and issuing digital prescriptions
            </p>
          </div>
        </div>

        {/* Mobile Toggle Button */}
        <button
          onClick={() => setShowMobileRoster(!showMobileRoster)}
          className="lg:hidden px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-xl flex items-center gap-2 border border-slate-200"
        >
          <Menu className="w-4 h-4" />
          <span>Select Patient ({filteredRosterPatients.length})</span>
        </button>
      </div>

      {/* Main Split-Panel Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[680px]">
        {/* LEFT PANEL: Persistent Patient Navigation List (4 cols on lg) */}
        <div
          className={`${
            showMobileRoster ? 'block' : 'hidden'
          } lg:block lg:col-span-4 bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col overflow-hidden`}
        >
          {/* Roster Search Header */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/70 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-indigo-600" />
                <span>Assigned Patient List</span>
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                {filteredRosterPatients.length} / {patients.length}
              </span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name or MRN..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 transition-all"
              />
            </div>
          </div>

          {/* Roster Vertical Navigation List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[640px]">
            {filteredRosterPatients.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs italic">
                No assigned patients match your search.
              </div>
            ) : (
              filteredRosterPatients.map((pat) => {
                const isSelected = pat.id === activePatient.id;
                const pUnread = healthStore.getUnreadMessageCount(pat.id);
                const pTasks = healthStore.getCareTasks(pat.id).filter((t) => t.status !== 'patient_confirmed');

                return (
                  <button
                    key={pat.id}
                    onClick={() => handlePatientSelect(pat.id)}
                    className={`w-full p-3.5 text-left transition-all flex items-start gap-3 relative ${
                      isSelected
                        ? 'bg-indigo-50/80 border-l-4 border-l-indigo-600 font-medium'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    {/* Patient Initials Avatar */}
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                        isSelected
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-800 border border-slate-200'
                      }`}
                    >
                      {pat.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-slate-900 text-xs truncate">
                          {pat.name}
                        </span>
                        <span
                          className={`px-2 py-0.2 rounded-full text-[9px] font-bold uppercase shrink-0 ${
                            pat.admissionStatus === 'admitted'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-indigo-100 text-indigo-800'
                          }`}
                        >
                          {pat.admissionStatus === 'admitted' ? 'Inpatient' : 'Post-Discharge'}
                        </span>
                      </div>

                      <div className="text-[10px] text-slate-500 font-mono truncate">
                        {pat.mrn} · {pat.age}y {pat.gender}
                      </div>

                      <p className="text-[11px] text-slate-700 truncate font-semibold">
                        {pat.diagnosis}
                      </p>

                      {/* Unobtrusive Attention Badges */}
                      <div className="flex items-center gap-1.5 pt-1">
                        {pUnread > 0 && (
                          <span className="px-1.5 py-0.2 rounded bg-rose-600 text-white text-[9px] font-bold">
                            {pUnread} Unread Msg
                          </span>
                        )}
                        {pTasks.length > 0 && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 border border-amber-200 text-[9px] font-bold">
                            {pTasks.length} Pending Order{pTasks.length > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Selected Patient Details Workspace (8 cols on lg) */}
        <div className="lg:col-span-8 space-y-4">
          {activePatient ? (
            <>
              {/* Top Quick Patient Overview Banner */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
                {/* Identity & Care Status */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-base shadow-xs shrink-0">
                      {activePatient.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold text-slate-900 tracking-tight">
                          {activePatient.name}
                        </h3>
                        <span className="text-xs font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                          {activePatient.mrn}
                        </span>
                        <span className="text-xs text-slate-500 font-medium">
                          {activePatient.age}y {activePatient.gender} · Blood Type: {activePatient.bloodType}
                        </span>
                      </div>

                      <p className="text-xs font-bold text-indigo-950 mt-0.5">
                        {overviewData.primaryDiagnosis}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase flex items-center gap-1.5 ${
                        activePatient.admissionStatus === 'admitted'
                          ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                          : 'bg-indigo-100 text-indigo-900 border border-indigo-200'
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>
                        {activePatient.admissionStatus === 'admitted'
                          ? `Admitted (${activePatient.roomNumber || 'Ward 4B'})`
                          : 'Post-Discharge / Home Care'}
                      </span>
                    </span>

                    {/* Primary Create Prescription Button */}
                    <button
                      onClick={() => setShowCreateRxModal(true)}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-2xs flex items-center gap-1.5 transition-colors shrink-0"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Issue Prescription</span>
                    </button>
                  </div>
                </div>

                {/* Toast Alerts */}
                {rxSuccessMsg && (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs font-semibold flex items-center justify-between gap-2 animate-in fade-in">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{rxSuccessMsg}</span>
                    </div>
                    <button onClick={() => setRxSuccessMsg(null)} className="text-emerald-700 hover:text-emerald-900">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Quick Stats Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  {/* Allergies */}
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-0.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Documented Allergies</span>
                    <p className="font-bold text-slate-900 truncate">
                      {activePatient.allergies && activePatient.allergies.length > 0
                        ? activePatient.allergies.join(', ')
                        : 'No Known Drug Allergies'}
                    </p>
                  </div>

                  {/* Active Rx Meds */}
                  <div
                    onClick={() => setActiveTab('meds')}
                    className="p-2.5 rounded-xl bg-teal-50/70 border border-teal-200 text-teal-950 space-y-0.5 cursor-pointer hover:bg-teal-100 transition-colors"
                  >
                    <span className="text-[10px] font-bold text-teal-700 uppercase block flex items-center gap-1">
                      <Pill className="w-3 h-3" />
                      <span>Active Prescriptions</span>
                    </span>
                    <p className="font-bold text-teal-900">{activeMeds.length} Active Rx Meds →</p>
                  </div>

                  {/* Vitals */}
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-0.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Latest Vitals</span>
                    <p className="font-mono text-[11px] font-bold text-slate-800 truncate">{vitalsText}</p>
                  </div>

                  {/* Next Appointment */}
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-0.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Next Follow-up</span>
                    <p className="font-bold text-slate-900 truncate">
                      {nextAppt ? `${nextAppt.date} at ${nextAppt.time}` : 'Scheduled Routine'}
                    </p>
                  </div>
                </div>

                {/* Attention Indicators Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <div className="flex items-center gap-2 flex-wrap">
                    {unreadCount > 0 && (
                      <button
                        onClick={() => setActiveTab('messages')}
                        className="px-2.5 py-1 rounded-xl bg-rose-600 text-white font-bold text-[11px] flex items-center gap-1 animate-pulse"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{unreadCount} Unread Message{unreadCount > 1 ? 's' : ''}</span>
                      </button>
                    )}
                    {reports.length > 0 && (
                      <button
                        onClick={() => setActiveTab('reports')}
                        className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] flex items-center gap-1 border border-slate-200"
                      >
                        <FileText className="w-3.5 h-3.5 text-indigo-600" />
                        <span>{reports.length} Diagnostic Reports</span>
                      </button>
                    )}
                  </div>

                  {onOpenAssignTaskModal && (
                    <button
                      onClick={() => onOpenAssignTaskModal(activePatient)}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs shadow-2xs flex items-center gap-1"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Assign Task</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Sub-Navigation Tab Bar */}
              <div className="bg-white p-2 rounded-2xl border border-slate-200/90 shadow-2xs flex items-center gap-1 overflow-x-auto text-xs font-semibold">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`px-3.5 py-2 rounded-xl transition-all shrink-0 flex items-center gap-1.5 ${
                    activeTab === 'overview'
                      ? 'bg-indigo-600 text-white shadow-2xs font-bold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Stethoscope className="w-3.5 h-3.5" />
                  <span>Overview & Timeline</span>
                </button>

                <button
                  onClick={() => setActiveTab('care_team')}
                  className={`px-3.5 py-2 rounded-xl transition-all shrink-0 flex items-center gap-1.5 ${
                    activeTab === 'care_team'
                      ? 'bg-indigo-600 text-white shadow-2xs font-bold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Care Team</span>
                </button>

                <button
                  onClick={() => setActiveTab('meds')}
                  className={`px-3.5 py-2 rounded-xl transition-all shrink-0 flex items-center gap-1.5 ${
                    activeTab === 'meds'
                      ? 'bg-indigo-600 text-white shadow-2xs font-bold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Pill className="w-3.5 h-3.5" />
                  <span>Prescriptions ({activeMeds.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('reports')}
                  className={`px-3.5 py-2 rounded-xl transition-all shrink-0 flex items-center gap-1.5 ${
                    activeTab === 'reports'
                      ? 'bg-indigo-600 text-white shadow-2xs font-bold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Reports ({reports.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('messages')}
                  className={`px-3.5 py-2 rounded-xl transition-all shrink-0 flex items-center gap-1.5 relative ${
                    activeTab === 'messages'
                      ? 'bg-indigo-600 text-white shadow-2xs font-bold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Follow-ups ({messages.length})</span>
                  {unreadCount > 0 && (
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('history')}
                  className={`px-3.5 py-2 rounded-xl transition-all shrink-0 flex items-center gap-1.5 ${
                    activeTab === 'history'
                      ? 'bg-indigo-600 text-white shadow-2xs font-bold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Audit History</span>
                </button>
              </div>

              {/* TAB 1: OVERVIEW & TIMELINE */}
              {activeTab === 'overview' && (
                <div className="space-y-5">
                  <PatientConditionOverview
                    patient={activePatient}
                    medications={meds}
                    reports={reports}
                    careTasks={careTasks}
                    onNavigateToTab={(tab) => {
                      if (tab === 'meds') setActiveTab('meds');
                      if (tab === 'reports') setActiveTab('reports');
                    }}
                  />
                  <SmartCareTimeline patientId={activePatient.id} userRole="doctor" />
                </div>
              )}

              {/* TAB 2: CARE TEAM ASSIGNMENT PANEL */}
              {activeTab === 'care_team' && (
                <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0">
                        <UserCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-base">
                          Care Team Management for {activePatient.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          Review and update clinical personnel assigned to MRN {activePatient.mrn}
                        </p>
                      </div>
                    </div>

                    <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-full border border-emerald-200">
                      Care Team Active
                    </span>
                  </div>

                  {/* Feedback Toast */}
                  {assignmentSuccessMsg && (
                    <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{assignmentSuccessMsg}</span>
                    </div>
                  )}

                  {/* Current Care Team Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {/* Primary Attending Physician */}
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Responsible Attending Physician
                      </span>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center shrink-0">
                          AC
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">
                            {activePatient.primaryDoctorName || 'Dr. Alistair Chen, MD'}
                          </p>
                          <p className="text-[11px] text-slate-500">Department of General Surgery</p>
                        </div>
                      </div>
                    </div>

                    {/* Assigned Nurse */}
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Assigned Registered Nurse
                      </span>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-teal-600 text-white font-bold flex items-center justify-center shrink-0">
                          RN
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">
                            {activePatient.assignedNurseName || 'Elena Rostova, RN'}
                          </p>
                          <p className="text-[11px] text-slate-500">Inpatient & Post-Discharge Nursing Service</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Assignment Form */}
                  <div className="p-5 rounded-2xl bg-indigo-50/50 border border-indigo-200/80 space-y-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-indigo-900 uppercase tracking-wider">
                      <UserPlus className="w-4 h-4 text-indigo-600" />
                      <span>Assign / Reassign Staff to Patient Care Team</span>
                    </div>

                    <form onSubmit={handleCareTeamAssignSubmit} className="space-y-4 text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="font-bold text-slate-800 block">
                            Target Patient:
                          </label>
                          <input
                            type="text"
                            disabled
                            value={`${activePatient.name} (${activePatient.mrn})`}
                            className="w-full p-2.5 bg-slate-100 border border-slate-300 rounded-xl font-medium text-slate-700 outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="font-bold text-slate-800 block">
                            Select Nurse from Staff Directory:
                          </label>
                          <select
                            value={selectedNurseId}
                            onChange={(e) => setSelectedNurseId(e.target.value)}
                            className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-semibold text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                          >
                            {nursesDirectory.map((nurse) => (
                              <option key={nurse.id} value={nurse.id}>
                                {nurse.name} — {nurse.qualification} ({nurse.department})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-slate-800 block">
                          Clinical Reason / Assignment Note:
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Ward rotation shift balance or post-op wound care supervision..."
                          value={assignmentReason}
                          onChange={(e) => setAssignmentReason(e.target.value)}
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="submit"
                          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-2xs text-xs flex items-center gap-1.5 transition-colors"
                        >
                          <UserCheck className="w-4 h-4" />
                          <span>Save Care Team Assignment</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* TAB 3: PRESCRIPTIONS & MEDS */}
              {activeTab === 'meds' && (
                <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">Prescription & Medication Records</h3>
                      <p className="text-xs text-slate-500">Digital prescription formulary for {activePatient.name} ({activePatient.mrn})</p>
                    </div>

                    <button
                      onClick={() => setShowCreateRxModal(true)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-2xs flex items-center gap-1.5 transition-colors shrink-0"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Issue New Digital Prescription</span>
                    </button>
                  </div>

                  {/* Active Prescriptions Grid */}
                  <div className="space-y-3">
                    <span className="font-bold text-slate-900 uppercase text-xs block">
                      Active Prescribed Medications ({activeMeds.length})
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      {activeMeds.length === 0 ? (
                        <div className="col-span-2 p-6 bg-slate-50 rounded-xl border border-dashed border-slate-300 text-center text-slate-500 italic">
                          No active prescriptions currently on file for this patient. Click "Issue New Digital Prescription" above to issue a new medication order.
                        </div>
                      ) : (
                        activeMeds.map((m) => (
                          <div key={m.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/80 space-y-3 shadow-2xs">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <MedicationThumbnail medication={m} size="sm" />
                                <div>
                                  <span className="font-bold text-slate-900 text-sm block">{m.name}</span>
                                  <span className="text-[11px] text-slate-500 font-semibold">{m.genericName} · {m.dosage}</span>
                                </div>
                              </div>
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-900 border border-emerald-300">
                                Active Rx
                              </span>
                            </div>

                            <div className="p-2.5 bg-white rounded-lg border border-slate-200/80 text-[11px] space-y-1">
                              <p className="text-slate-800">
                                <strong>Instructions (Sig):</strong> {m.instructions}
                              </p>
                              <p className="text-slate-500">
                                <strong>Duration:</strong> {m.startDate} to {m.endDate} ({m.durationDays} days)
                              </p>
                              {m.prescribingDoctor && (
                                <p className="text-indigo-900 font-medium">
                                  <strong>Prescribed By:</strong> {m.prescribingDoctor.name} ({m.rxNumber ? `#${m.rxNumber}` : 'Digital Rx'})
                                </p>
                              )}
                            </div>

                            <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between">
                              <span className="text-[11px] text-slate-500">
                                Food: <strong>{m.foodInteraction || 'Take with food'}</strong>
                              </span>

                              <button
                                onClick={() => handleDiscontinueMed(m.id, m.name)}
                                className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg border border-rose-200 text-[11px] flex items-center gap-1 transition-colors"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Discontinue Rx</span>
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Discontinued Prescriptions */}
                  {discontinuedMeds.length > 0 && (
                    <div className="pt-4 border-t border-slate-100 space-y-3">
                      <span className="font-bold text-slate-500 uppercase text-xs block">
                        Discontinued Prescriptions History ({discontinuedMeds.length})
                      </span>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        {discontinuedMeds.map((m) => (
                          <div key={m.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-100/60 opacity-75 space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-700">{m.name} ({m.dosage})</span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-200 text-slate-700">
                                Discontinued
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500">{m.instructions}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: DIAGNOSTIC REPORTS */}
              {activeTab === 'reports' && (
                <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">Diagnostic Reports & Workups</h3>
                      <p className="text-xs text-slate-500">Laboratory and imaging records for {activePatient.name}</p>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                      {reports.length} Diagnostic Reports
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
                    {reports.length === 0 ? (
                      <p className="py-8 text-center text-slate-400 italic">No diagnostic reports on file.</p>
                    ) : (
                      reports.map((r) => (
                        <div key={r.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-900 text-sm">{r.title}</span>
                            <span className="text-slate-400 font-mono text-[11px]">{new Date(r.date).toLocaleDateString()}</span>
                          </div>
                          <p className="text-slate-700">{r.findings}</p>
                          <div className="p-2.5 bg-teal-50 rounded-lg border border-teal-200 text-teal-950 font-medium flex items-center justify-between">
                            <span>Impression: {r.impression}</span>
                            <button
                              onClick={() => setSelectedReportToView(r)}
                              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg shadow-2xs shrink-0 flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 5: FOLLOW-UP MESSAGES */}
              {activeTab === 'messages' && (
                <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">Follow-up Message Thread</h3>
                      <p className="text-xs text-slate-500">In-context communication log with {activePatient.name}</p>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                      {messages.length} Messages
                    </span>
                  </div>

                  {/* Messages Feed */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 max-h-[320px] overflow-y-auto">
                    {messages.length === 0 ? (
                      <p className="py-8 text-center text-slate-400 italic">No messages in thread.</p>
                    ) : (
                      messages.map((msg) => {
                        const isDoc = msg.senderRole === 'doctor';
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${isDoc ? 'items-end' : 'items-start'} space-y-1`}
                          >
                            <span className="text-[10px] text-slate-400 font-medium px-1">
                              {msg.senderName} · {msg.timestamp}
                            </span>
                            <div
                              className={`max-w-[80%] p-3 rounded-xl text-xs leading-relaxed ${
                                isDoc
                                  ? 'bg-indigo-600 text-white rounded-br-xs'
                                  : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs'
                              }`}
                            >
                              {msg.text}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Reply Form */}
                  <form onSubmit={handleSendReply} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={`Send a message to ${activePatient.name}...`}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="flex-1 p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30"
                    />
                    <button
                      type="submit"
                      disabled={!replyText.trim()}
                      className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold text-xs rounded-xl shadow-2xs flex items-center gap-1 shrink-0"
                    >
                      <span>Send</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 6: AUDIT HISTORY */}
              {activeTab === 'history' && (
                <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="font-bold text-sm text-slate-900">Clinical Audit Log & Record Changes</h3>
                    <p className="text-xs text-slate-500">Historical record changes for {activePatient.name}</p>
                  </div>

                  <div className="divide-y divide-slate-100 text-xs">
                    {recordChanges.length === 0 ? (
                      <p className="py-8 text-center text-slate-400 italic">No record changes logged for this patient.</p>
                    ) : (
                      recordChanges.map((chg) => (
                        <div key={chg.id} className="py-3 space-y-1">
                          <div className="flex items-center justify-between font-semibold">
                            <span className="text-slate-900">{chg.fieldName}</span>
                            <span className="font-mono text-slate-400 text-[11px]">{new Date(chg.timestamp).toLocaleDateString()}</span>
                          </div>
                          <p className="text-slate-600 text-[11px]">
                            <strong>Value: </strong> {chg.newValue} (Changed by {chg.changedByName})
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400 text-xs">
              Select a patient from the list on the left to view their clinical workspace.
            </div>
          )}
        </div>
      </div>

      {/* Prescription Creation Modal */}
      {activePatient && (
        <DoctorCreatePrescriptionModal
          patient={activePatient}
          isOpen={showCreateRxModal}
          onClose={() => setShowCreateRxModal(false)}
          onSuccess={() => {
            setRxSuccessMsg(`New digital prescription issued successfully for ${activePatient.name}! The medicines are now live in the patient's Medicines section.`);
            setActiveTab('meds');
            setTimeout(() => setRxSuccessMsg(null), 7000);
          }}
        />
      )}

      {/* Report Modal View */}
      {selectedReportToView && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base">{selectedReportToView.title}</h3>
                <p className="text-xs text-slate-500">{selectedReportToView.hospital} · {selectedReportToView.department}</p>
              </div>
              <button onClick={() => setSelectedReportToView(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <strong>Findings:</strong> {selectedReportToView.findings}
              </div>
              <div className="p-3 bg-teal-50 rounded-xl border border-teal-200 text-teal-950 font-medium">
                <strong>Impression:</strong> {selectedReportToView.impression}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
