import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Search,
  Filter,
  Clock,
  Send,
  UserCheck,
  ChevronRight,
  ExternalLink,
  ShieldAlert,
  CheckCircle2,
  Calendar,
  AlertCircle,
  FileText,
  Sparkles,
  Stethoscope,
  Pill,
  Activity,
  PlusCircle,
  Check
} from 'lucide-react';
import { Patient, PatientMessage } from '../../types';
import { healthStore } from '../../services/healthStore';
import { InChatPrescriptionComposerModal } from './InChatPrescriptionComposerModal';

interface DoctorFollowupsInboxProps {
  patients: Patient[];
  onSelectPatient: (patientId: string, tab?: string) => void;
}

export const DoctorFollowupsInbox: React.FC<DoctorFollowupsInboxProps> = ({
  patients,
  onSelectPatient
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'needs_reply'>('all');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    patients[0]?.id || 'pat_david_vance'
  );
  const [replyText, setReplyText] = useState('');
  const [showInChatRxModal, setShowInChatRxModal] = useState(false);

  // Keep selected patient valid if patients array changes
  useEffect(() => {
    if (patients.length > 0 && !patients.some((p) => p.id === selectedPatientId)) {
      setSelectedPatientId(patients[0].id);
    }
  }, [patients, selectedPatientId]);

  // Mark messages as read when a patient conversation is active
  useEffect(() => {
    if (selectedPatientId) {
      healthStore.markMessagesAsRead(selectedPatientId);
    }
  }, [selectedPatientId]);

  const activePatient = patients.find((p) => p.id === selectedPatientId) || patients[0];

  // Helper info for Outstanding Task per patient
  const getPatientOutstandingTask = (patient: Patient): string => {
    switch (patient.id) {
      case 'pat_david_vance':
        return 'Fasting Glucose & Central Clinic HbA1c Lab Panel Verification';
      case 'pat_elena_garza':
        return 'Post-Op Knee Arthroplasty Range-of-Motion & PT Mobilization Clearance';
      case 'pat_robert_chen':
        return 'Inhaler Treatment Response & Peak Flow Meter Evaluation (410 L/min)';
      case 'pat_rachel_maddox':
        return 'Fluid Retention Check & Lisinopril Morning Dosing Schedule';
      case 'pat_zoe_kravitz':
        return 'Laparoscopic Wound Healing Review & Light Work Clearance';
      default:
        return 'Routine Outpatient Follow-up Recovery Milestone Review';
    }
  };

  // Filter roster
  const filteredPatients = patients.filter((patient) => {
    const msgs = healthStore.getPatientMessages(patient.id);
    const unreadCount = healthStore.getUnreadMessageCount(patient.id);
    const lastMsg = msgs[msgs.length - 1];
    const needsReply = unreadCount > 0 || (lastMsg && lastMsg.senderRole === 'patient');

    if (filterMode === 'needs_reply' && !needsReply) {
      return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        patient.name.toLowerCase().includes(q) ||
        patient.mrn.toLowerCase().includes(q) ||
        (patient.diagnosis || '').toLowerCase().includes(q)
      );
    }

    return true;
  });

  const totalUnreadCount = healthStore.getUnreadMessageCount();
  const needsReplyCount = patients.filter((p) => {
    const unread = healthStore.getUnreadMessageCount(p.id);
    const msgs = healthStore.getPatientMessages(p.id);
    const lastMsg = msgs[msgs.length - 1];
    return unread > 0 || (lastMsg && lastMsg.senderRole === 'patient');
  }).length;

  const activeMessages = selectedPatientId ? healthStore.getPatientMessages(selectedPatientId) : [];
  const activeAppts = selectedPatientId ? healthStore.getAppointments(selectedPatientId) : [];
  const nextAppt = activeAppts.find((a) => a.status === 'scheduled' || a.status === 'confirmed');

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedPatientId) return;

    healthStore.sendDoctorReply(selectedPatientId, replyText);
    setReplyText('');
  };

  const handleQuickTemplateClick = (templateText: string) => {
    setReplyText((prev) => (prev ? `${prev} ${templateText}` : templateText));
  };

  return (
    <div className="space-y-5">
      {/* Top Banner Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <span>Doctor Follow-up Inbox</span>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200">
                  5 Assigned Patients
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                Centralized messaging roster for reviewing patient queries, symptom updates, and issuing in-chat prescriptions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>
                <strong>{needsReplyCount}</strong> Pending Replies
              </span>
            </div>
            {totalUnreadCount > 0 && (
              <div className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                <span>{totalUnreadCount} Unread Message{totalUnreadCount > 1 ? 's' : ''}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Dual-Panel Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[620px]">
        {/* LEFT PANEL: Patient Inbox Roster (5 cols on lg) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col overflow-hidden">
          {/* Search & Filter Header */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search patient roster by name or MRN..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 transition-all"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-2 text-xs font-semibold">
              <button
                onClick={() => setFilterMode('all')}
                className={`flex-1 py-1.5 px-3 rounded-xl transition-all text-center border ${
                  filterMode === 'all'
                    ? 'bg-indigo-600 text-white border-indigo-600 font-bold shadow-2xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                All Conversations ({patients.length})
              </button>
              <button
                onClick={() => setFilterMode('needs_reply')}
                className={`flex-1 py-1.5 px-3 rounded-xl transition-all text-center flex items-center justify-center gap-1.5 border ${
                  filterMode === 'needs_reply'
                    ? 'bg-amber-600 text-white border-amber-600 font-bold shadow-2xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span>Needs Reply</span>
                {needsReplyCount > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      filterMode === 'needs_reply'
                        ? 'bg-white/30 text-white'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {needsReplyCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Roster Patient List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {filteredPatients.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs space-y-2">
                <MessageSquare className="w-8 h-8 mx-auto text-slate-300" />
                <p>No follow-up conversations match your search filter.</p>
              </div>
            ) : (
              filteredPatients.map((patient) => {
                const isSelected = patient.id === selectedPatientId;
                const msgs = healthStore.getPatientMessages(patient.id);
                const unreadCount = healthStore.getUnreadMessageCount(patient.id);
                const lastMsg = msgs[msgs.length - 1];
                const needsReply = unreadCount > 0 || (lastMsg && lastMsg.senderRole === 'patient');

                return (
                  <button
                    key={patient.id}
                    onClick={() => setSelectedPatientId(patient.id)}
                    className={`w-full p-4 text-left transition-all flex items-start gap-3 relative ${
                      isSelected
                        ? 'bg-indigo-50/70 border-l-4 border-l-indigo-600'
                        : 'hover:bg-slate-50/80'
                    }`}
                  >
                    {/* Patient Avatar Initials */}
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                        isSelected
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'bg-slate-100 border border-slate-200 text-slate-700'
                      }`}
                    >
                      {patient.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-slate-900 text-xs truncate">
                          {patient.name}
                        </span>
                        {lastMsg && (
                          <span className="text-[10px] text-slate-400 shrink-0 font-medium">
                            {lastMsg.timestamp}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-mono">
                        <span>{patient.mrn}</span>
                        <span>·</span>
                        <span className="capitalize text-slate-600">
                          {patient.admissionStatus === 'post_discharge'
                            ? 'Post-Discharge'
                            : patient.admissionStatus.replace(/_/g, ' ')}
                        </span>
                      </div>

                      {/* Latest Message Preview */}
                      {lastMsg ? (
                        <p className="text-[11px] text-slate-600 truncate font-normal pt-0.5">
                          {lastMsg.senderRole === 'doctor' ? (
                            <strong className="text-indigo-600 font-semibold">You: </strong>
                          ) : null}
                          {lastMsg.isPrescriptionCard ? '[Structured Prescription Card]' : lastMsg.text}
                        </p>
                      ) : (
                        <p className="text-[11px] text-slate-400 italic">No messages sent yet</p>
                      )}

                      {/* Status Badges */}
                      <div className="flex items-center gap-1.5 pt-1">
                        {unreadCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-600 text-white animate-pulse">
                            {unreadCount} New Message{unreadCount > 1 ? 's' : ''}
                          </span>
                        )}
                        {needsReply && unreadCount === 0 && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            Needs Reply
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

        {/* RIGHT PANEL: Interactive Conversation View (7 cols on lg) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col overflow-hidden">
          {activePatient ? (
            <>
              {/* Conversation Patient Header */}
              <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-2xs shrink-0">
                    {activePatient.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <span>{activePatient.name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-mono font-medium border border-slate-200">
                        {activePatient.mrn}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      {activePatient.age}y {activePatient.gender} · {activePatient.hospital}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* + Add Prescription Button inside Doctor Chat */}
                  <button
                    onClick={() => setShowInChatRxModal(true)}
                    className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs shadow-2xs flex items-center gap-1.5 transition-colors"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>+ Add Prescription</span>
                  </button>

                  <button
                    onClick={() => onSelectPatient(activePatient.id, 'overview')}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-xs shadow-2xs flex items-center gap-1 transition-colors"
                  >
                    <span>Open Chart</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Follow-up Context Banner */}
              <div className="p-4 bg-slate-900 text-slate-100 border-b border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-indigo-400 uppercase text-[10px] tracking-wider font-bold flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5" />
                    Follow-up Clinical Context Banner
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] uppercase font-bold border border-slate-700">
                    {activePatient.admissionStatus.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700 space-y-0.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Primary Diagnosis</span>
                    <p className="font-bold text-white truncate">{activePatient.diagnosis}</p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700 space-y-0.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Next Follow-up Consultation</span>
                    <p className="font-bold text-teal-300 truncate">
                      {nextAppt ? `${nextAppt.date} at ${nextAppt.time}` : 'Scheduled Routine Follow-up'}
                    </p>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-indigo-950/60 border border-indigo-800/80 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-indigo-200 block text-[11px]">Outstanding Clinical Task / Focus:</span>
                    <p className="text-indigo-100 text-[11px] font-medium">{getPatientOutstandingTask(activePatient)}</p>
                  </div>
                </div>
              </div>

              {/* Chronological Messages Container */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4 max-h-[360px] bg-slate-50/50">
                {activeMessages.length === 0 ? (
                  <div className="py-12 text-center space-y-2 text-slate-400 text-xs">
                    <MessageSquare className="w-8 h-8 mx-auto text-slate-300" />
                    <p>No messages in this follow-up thread yet.</p>
                  </div>
                ) : (
                  activeMessages.map((msg) => {
                    const isDoctor = msg.senderRole === 'doctor';

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isDoctor ? 'items-end' : 'items-start'} space-y-1`}
                      >
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 px-1 font-medium">
                          <span>{msg.senderName}</span>
                          <span>·</span>
                          <span>{msg.timestamp}</span>
                        </div>

                        {msg.isPrescriptionCard ? (
                          /* Structured Prescription Card in Chat */
                          <div className="max-w-[85%] sm:max-w-[75%] p-4 rounded-2xl bg-gradient-to-br from-teal-50 to-indigo-50 border border-teal-200 text-xs space-y-3 shadow-2xs">
                            <div className="flex items-center justify-between border-b border-teal-200 pb-2">
                              <span className="font-bold text-teal-950 flex items-center gap-1.5 text-xs">
                                <Pill className="w-4 h-4 text-teal-700" />
                                <span>Digital Prescription Card</span>
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-teal-600 text-white text-[10px] font-bold uppercase">
                                Issued
                              </span>
                            </div>

                            <p className="text-slate-800 font-medium">{msg.text}</p>

                            {msg.prescriptionItems && (
                              <div className="space-y-1.5 bg-white/80 p-2.5 rounded-xl border border-teal-100">
                                <span className="font-bold text-[10px] uppercase text-slate-500 block">Prescribed Items:</span>
                                {msg.prescriptionItems.map((item, idx) => (
                                  <div key={idx} className="text-slate-900 text-[11px] font-medium">
                                    • <strong>{item.name} ({item.dosage})</strong> — {item.instructions} ({item.durationDays} days)
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="flex items-center justify-between pt-1">
                              <span className="text-[10px] text-slate-500">
                                {msg.isAddedToMedicines ? (
                                  <strong className="text-emerald-700 flex items-center gap-1">
                                    <Check className="w-3 h-3" /> Added to Patient Medicines
                                  </strong>
                                ) : (
                                  'Ready for patient review & medication sync'
                                )}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div
                            className={`max-w-[85%] sm:max-w-[75%] p-3.5 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                              isDoctor
                                ? 'bg-indigo-600 text-white rounded-br-xs'
                                : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs'
                            }`}
                          >
                            <p className="whitespace-pre-line">{msg.text}</p>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Quick Template Chips & Reply Composer */}
              <div className="p-4 border-t border-slate-100 bg-white space-y-3">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-slate-400 font-bold uppercase text-[10px] mr-1">Quick Templates:</span>
                  <button
                    type="button"
                    onClick={() => handleQuickTemplateClick('Please continue your current prescribed regimen.')}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors"
                  >
                    Continue regimen
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickTemplateClick('Take your medication with your morning meal as instructed.')}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors"
                  >
                    Take with meal
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickTemplateClick('Lab results have been reviewed and look reassuring.')}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors"
                  >
                    Labs reviewed
                  </button>
                </div>

                <form onSubmit={handleSendReply} className="flex items-end gap-2">
                  <div className="flex-1 relative">
                    <textarea
                      rows={2}
                      placeholder={`Write a follow-up reply or click "+ Add Prescription" above...`}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendReply(e);
                        }
                      }}
                      className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 transition-all resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!replyText.trim()}
                    className="px-4 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold text-xs rounded-xl shadow-2xs flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    <span>Send</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="p-12 text-center text-slate-400 text-xs">
              Select a patient from the roster to view their follow-up conversation thread.
            </div>
          )}
        </div>
      </div>

      {/* In-Chat Prescription Composer Modal */}
      {activePatient && (
        <InChatPrescriptionComposerModal
          patient={activePatient}
          isOpen={showInChatRxModal}
          onClose={() => setShowInChatRxModal(false)}
          onSuccess={() => {
            // Trigger UI update
            setSelectedPatientId(activePatient.id);
          }}
        />
      )}
    </div>
  );
};
