import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  Send,
  User,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Stethoscope,
  Pill
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';

export const PatientDoctorContact: React.FC = () => {
  const [, setTick] = useState(0);

  // Subscribe to healthStore changes for live reactivity across dashboards
  useEffect(() => {
    const unsubscribe = healthStore.subscribe(() => {
      setTick((t) => t + 1);
    });
    return unsubscribe;
  }, []);

  const patient = healthStore.getSelectedPatient();
  const rawMessages = healthStore.getPatientMessages(patient.id);

  const [newMsg, setNewMsg] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Map healthStore messages to display model
  const messages = rawMessages.map((m) => ({
    id: m.id,
    sender: m.senderName,
    text: m.text,
    time: m.timestamp,
    isMe: m.senderRole === 'patient',
    isPrescriptionCard: m.isPrescriptionCard,
    prescriptionItems: m.prescriptionItems,
    isAddedToMedicines: m.isAddedToMedicines
  }));

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMsg.trim()) return;

    try {
      setErrorMessage(null);
      healthStore.sendPatientMessage(patient.id, newMsg);
      setNewMsg('');
    } catch (err: any) {
      setErrorMessage(err.message || 'Unable to deliver message to physician portal.');
    }
  };

  const handleQuickPrompt = (promptText: string) => {
    try {
      setErrorMessage(null);
      healthStore.sendPatientMessage(patient.id, promptText);
    } catch (err: any) {
      setErrorMessage(err.message || 'Unable to deliver message.');
    }
  };

  const quickPrompts = [
    'I checked my blood pressure this morning and it was 120/80.',
    'Is it normal to have mild soreness at the surgical site today?',
    'Should I take my morning medication before or after meals?',
    'Has my HbA1c lab result come through from the central clinic?'
  ];

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
          <span>Permitted Post-Discharge Communication</span>
          <span>·</span>
          <span className="font-semibold text-teal-700 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Direct Shared Physician Communication Store
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Doctor & Surgical Care Team Contact
        </h1>
        <p className="text-xs text-slate-600">
          Direct messaging channel with {patient.primaryDoctorName || 'Dr. Alistair Chen, MD'} ({patient.name} · {patient.mrn})
        </p>
      </div>

      {/* Chat Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col h-[580px]">
        {/* Recipient Header */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-2xs">
              AC
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900">{patient.primaryDoctorName || 'Dr. Alistair Chen, MD'}</h3>
              <p className="text-[11px] text-slate-500">Attending Surgeon · St. Jude Medical Center</p>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Active Communication Channel
          </span>
        </div>

        {/* Message Thread */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-slate-50/50">
          {messages.length === 0 ? (
            <div className="py-16 text-center space-y-2 text-slate-400 text-xs">
              <MessageSquare className="w-8 h-8 mx-auto text-slate-300" />
              <p>No messages in this chat thread yet.</p>
              <p className="text-[11px] text-slate-500">
                Send a question to {patient.primaryDoctorName} to begin the conversation.
              </p>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.isMe ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[10px] text-slate-400 mb-1 px-1 font-medium">
                  {m.sender} · {m.time}
                </span>
                {m.isPrescriptionCard ? (
                  <div className="max-w-md p-4 rounded-2xl bg-gradient-to-br from-teal-50 to-indigo-50 border border-teal-200 text-xs space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between border-b border-teal-200 pb-2">
                      <span className="font-bold text-teal-950 flex items-center gap-1.5 text-xs">
                        <Pill className="w-4 h-4 text-teal-700" />
                        <span>Digital Prescription Card</span>
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-teal-600 text-white text-[10px] font-bold uppercase">
                        Issued
                      </span>
                    </div>

                    <p className="text-slate-800 font-medium">{m.text}</p>

                    {m.prescriptionItems && (
                      <div className="space-y-1.5 bg-white/80 p-2.5 rounded-xl border border-teal-100">
                        <span className="font-bold text-[10px] uppercase text-slate-500 block">Prescribed Medicines:</span>
                        {m.prescriptionItems.map((item, idx) => (
                          <div key={idx} className="text-slate-900 text-[11px] font-medium">
                            • <strong>{item.name} ({item.dosage})</strong> — {item.instructions} ({item.durationDays} days)
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="pt-2">
                      {m.isAddedToMedicines ? (
                        <span className="text-emerald-700 font-bold flex items-center gap-1 text-[11px]">
                          <CheckCircle2 className="w-4 h-4" /> Added to Your Medicines
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            if (m.prescriptionItems) {
                              healthStore.issuePrescription({
                                patientId: patient.id,
                                doctorId: 'usr_doc_chen',
                                medicines: m.prescriptionItems.map((item) => ({
                                  name: item.name,
                                  dosage: item.dosage,
                                  frequencyDescription: item.frequencyDescription,
                                  durationDays: item.durationDays,
                                  instructions: item.instructions,
                                  foodInteraction: (item.foodInteraction as any) || 'Take with food'
                                }))
                              });
                              healthStore.markPrescriptionAddedToMedicines(m.id);
                            }
                          }}
                          className="w-full py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs shadow-2xs flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Pill className="w-3.5 h-3.5" />
                          <span>Add Prescribed Medicines to My Medicines</span>
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div
                    className={`max-w-md p-3.5 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                      m.isMe
                        ? 'bg-teal-600 text-white rounded-tr-xs'
                        : 'bg-white text-slate-800 rounded-tl-xs border border-slate-200'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{m.text}</p>
                  </div>
                )}
              </div>
            ))
          )}

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Question Suggestions */}
        <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto text-[11px] scrollbar-none">
          <span className="text-slate-400 shrink-0 font-medium text-[10px] uppercase">Quick Ask:</span>
          {quickPrompts.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleQuickPrompt(q)}
              className="shrink-0 bg-white hover:bg-teal-50 hover:text-teal-800 hover:border-teal-300 text-slate-700 px-2.5 py-1 rounded-full border border-slate-200 shadow-2xs transition-colors text-left font-medium"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Send Input */}
        <form onSubmit={handleSend} className="p-3 border-t border-slate-100 bg-white flex items-center gap-2">
          <input
            type="text"
            placeholder="Type your message or question for Dr. Chen..."
            value={newMsg}
            onChange={(e) => setNewMsg(e.target.value)}
            className="flex-1 text-xs text-slate-800 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:bg-white outline-none"
          />
          <button
            type="submit"
            disabled={!newMsg.trim()}
            className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white text-xs font-semibold rounded-xl shadow-xs flex items-center gap-1.5 transition-colors shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
