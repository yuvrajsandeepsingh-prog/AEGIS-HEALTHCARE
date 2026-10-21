import React, { useState } from 'react';
import {
  PhoneCall,
  AlertOctagon,
  ShieldAlert,
  Send,
  CheckCircle2,
  AlertTriangle,
  User,
  Clock,
  Radio,
  Info
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';

export const PatientEmergency: React.FC = () => {
  const patient = healthStore.getSelectedPatient();
  const [sosMessage, setSosMessage] = useState('Acute abdominal discomfort and dizziness post-discharge. Please assist.');
  const [isSimulating, setIsSimulating] = useState(false);
  const [lastDispatchedAt, setLastDispatchedAt] = useState<string | null>(null);

  const handleTriggerSos = () => {
    setIsSimulating(true);
    setTimeout(() => {
      healthStore.triggerSimulatedEmergencyAlert(patient.id, sosMessage);
      setIsSimulating(false);
      setLastDispatchedAt(new Date().toLocaleTimeString());
    }, 1200);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
          <span>Patient Safety & Escalation</span>
          <span>·</span>
          <span className="font-medium text-rose-700">Simulated Emergency Dispatch</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Emergency Contacts & SOS Alerts
        </h1>
        <p className="text-xs text-slate-600">
          Configured emergency contacts, notification preferences, and simulated rapid clinical escalation
        </p>

        {/* Disclaimer */}
        <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
          <Info className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>Prototype Disclaimer:</strong> Emergency dispatch below runs in simulated test mode. No actual 911 calls, SMS gateways, or hardware sirens are connected in this prototype.
          </span>
        </div>
      </div>

      {/* SOS Trigger Panel */}
      <div className="bg-gradient-to-br from-rose-50/70 via-white to-amber-50/50 p-6 rounded-2xl border border-rose-200 shadow-xs space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-md animate-pulse">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-950">Simulated Emergency SOS Broadcast</h3>
              <p className="text-xs text-slate-600">
                Immediately broadcasts simulated emergency packets to Sarah Vance (Primary), Michael Vance, and the St. Jude on-call surgical service.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-800">
            Simulated Emergency Message Payload:
          </label>
          <input
            type="text"
            value={sosMessage}
            onChange={(e) => setSosMessage(e.target.value)}
            className="w-full text-xs text-slate-800 p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <button
            onClick={handleTriggerSos}
            disabled={isSimulating}
            className="px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold text-xs tracking-wide uppercase flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-50"
          >
            <Radio className="w-4 h-4" />
            <span>{isSimulating ? 'Transmitting Simulated Packets...' : 'Trigger Simulated SOS Alert'}</span>
          </button>

          {lastDispatchedAt && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
              <CheckCircle2 className="w-4 h-4" />
              <span>Simulated broadcast logged at {lastDispatchedAt}</span>
            </div>
          )}
        </div>
      </div>

      {/* Emergency Contacts List */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
          Authorized Next-of-Kin Contacts
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {patient.emergencyContacts.map((contact) => (
            <div
              key={contact.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center font-bold text-sm">
                    {contact.name[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-slate-900">{contact.name}</h4>
                      {contact.isPrimary && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 border border-teal-200">
                          Primary Contact
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">{contact.relationship}</p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 text-xs space-y-1.5 font-mono">
                <div className="flex items-center justify-between">
                  <span className="font-sans text-slate-500">Phone:</span>
                  <span className="text-slate-900 font-bold">{contact.phone}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-sans text-slate-500">Email:</span>
                  <span className="text-slate-800">{contact.email}</span>
                </div>
              </div>

              {/* Preferences */}
              <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1">
                <span>Channels:</span>
                <span className="font-medium text-teal-700 bg-teal-50 px-2 py-0.5 rounded">SMS ✓</span>
                <span className="font-medium text-teal-700 bg-teal-50 px-2 py-0.5 rounded">App Alert ✓</span>
                {contact.notificationPreferences.voiceCall && (
                  <span className="font-medium text-teal-700 bg-teal-50 px-2 py-0.5 rounded">Voice Call ✓</span>
                )}
              </div>

              {/* Simulated Delivery Logs */}
              {contact.simulatedAlertHistory && contact.simulatedAlertHistory.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Recent Simulated Log:</span>
                  {contact.simulatedAlertHistory.slice(0, 2).map((item) => (
                    <div key={item.id} className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
                      <div className="flex items-center justify-between text-slate-400 text-[10px]">
                        <span>{item.type}</span>
                        <span>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="mt-0.5 text-slate-800 font-medium">{item.message}</p>
                      <span className="text-[10px] text-emerald-700 font-bold block mt-1">
                        Status: Simulated Dispatched & Delivered ✓
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
