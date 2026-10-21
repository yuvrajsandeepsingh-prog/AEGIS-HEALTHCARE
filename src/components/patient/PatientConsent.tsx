import React, { useState } from 'react';
import {
  ShieldCheck,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  AlertTriangle,
  Send,
  X,
  FileCheck2,
  Calendar,
  User,
  Info
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { ConsentRecord } from '../../types';

export const PatientConsent: React.FC = () => {
  const patient = healthStore.getSelectedPatient();
  const consents = healthStore.getConsents(patient.id);
  const [selectedConsent, setSelectedConsent] = useState<ConsentRecord>(consents[0]);
  const [activeTab, setActiveTab] = useState<'ai_explainer' | 'risks_benefits' | 'formal_document'>('ai_explainer');
  const [customQuestion, setCustomQuestion] = useState('');
  const [qnaList, setQnaList] = useState<Array<{ q: string; a: string }>>(selectedConsent.aiFaq);
  const [signatureName, setSignatureName] = useState(patient.name);
  const [showSignDialog, setShowSignDialog] = useState(false);
  const [showDeclineDialog, setShowDeclineDialog] = useState(false);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuestion.trim()) return;

    const answer = `Based on Dr. Chen's care plan: This follow-up scan is a gentle, non-invasive imaging check. You will be comfortably lying down, there are no needles or surgical cuts, and it simply verifies that your biliary drainage tubes are clear and healthy.`;
    setQnaList((prev) => [...prev, { q: customQuestion, a: answer }]);
    setCustomQuestion('');
  };

  const handleConsentSubmit = () => {
    healthStore.submitConsent(selectedConsent.id, 'consented', signatureName);
    setShowSignDialog(false);
    setFeedbackNotice('Your digital consent has been recorded and transmitted to Dr. Alistair Chen.');
    setTimeout(() => setFeedbackNotice(null), 3000);
  };

  const handleDeclineSubmit = () => {
    healthStore.submitConsent(selectedConsent.id, 'declined');
    setShowDeclineDialog(false);
    setFeedbackNotice('You have declined this procedure. Your clinical team has been informed.');
    setTimeout(() => setFeedbackNotice(null), 3000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
          <span>Informed Consent & Shared Decision Making</span>
          <span>·</span>
          <span className="font-medium text-teal-700">AI Plain-Language Translation</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Consent & Procedure Center
        </h1>
        <p className="text-xs text-slate-600">
          Review doctor-ordered procedures with clear, plain-language AI explanations before signing
        </p>

        {feedbackNotice && (
          <div className="mt-3 p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
            <span>{feedbackNotice}</span>
          </div>
        )}
      </div>

      {/* Main Consent Viewer */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        {/* Top Status & Title Bar */}
        <div className="p-6 border-b border-slate-200 bg-slate-50/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200">
                  {selectedConsent.status === 'consented' ? 'Signed & Consented' : 'Consent Pending'}
                </span>
                <span className="text-xs text-slate-500">Ordered by {selectedConsent.clinicianName}</span>
              </div>
              <h2 className="text-lg font-bold text-slate-950">{selectedConsent.procedureName}</h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Clinical Indication: {selectedConsent.reason}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {selectedConsent.status === 'consented' ? (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Digitally Signed on {new Date(selectedConsent.consentedAt || '').toLocaleDateString()}</span>
                </div>
              ) : (
                <>
                  <button
                    onClick={() => setShowDeclineDialog(true)}
                    className="px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    Decline
                  </button>
                  <button
                    onClick={() => setShowSignDialog(true)}
                    className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs"
                  >
                    Give Informed Consent
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Sub Navigation Tabs */}
          <div className="flex items-center gap-2 mt-5 pt-3 border-t border-slate-200/60">
            <button
              onClick={() => setActiveTab('ai_explainer')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'ai_explainer'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Plain-Language Guide</span>
            </button>

            <button
              onClick={() => setActiveTab('risks_benefits')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'risks_benefits'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              Risks, Benefits & Alternatives
            </button>

            <button
              onClick={() => setActiveTab('formal_document')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'formal_document'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              Doctor's Formal Clinical Document
            </button>
          </div>
        </div>

        {/* Tab 1: AI Plain-Language Guide */}
        {activeTab === 'ai_explainer' && (
          <div className="p-6 space-y-6">
            {/* AI Summary Banner */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-50/90 via-white to-teal-50/70 border border-indigo-200 shadow-2xs space-y-3">
              <div className="flex items-center gap-2 text-indigo-900 font-bold text-xs uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>What Does This Mean In Plain Language?</span>
              </div>
              <p className="text-sm font-medium text-slate-800 leading-relaxed">
                {selectedConsent.aiPlainLanguageExplanation}
              </p>
            </div>

            {/* Key Takeaways */}
            <div className="space-y-3">
              <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider">
                Key Facts You Should Know
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedConsent.aiKeyTakeaways.map((takeaway, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span className="text-slate-700 leading-relaxed">{takeaway}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Interactive FAQ */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-slate-500" />
                <span>Frequently Asked Questions</span>
              </h3>

              <div className="space-y-2.5">
                {qnaList.map((item, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                    <p className="font-bold text-slate-900">Q: {item.q}</p>
                    <p className="text-slate-600 leading-relaxed pl-2 border-l-2 border-teal-500">
                      {item.a}
                    </p>
                  </div>
                ))}
              </div>

              {/* Ask Question Input */}
              <form onSubmit={handleAskQuestion} className="flex items-center gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Ask a question about this procedure in plain language..."
                  value={customQuestion}
                  onChange={(e) => setCustomQuestion(e.target.value)}
                  className="flex-1 text-xs text-slate-800 px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Ask AI</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Tab 2: Risks, Benefits & Alternatives */}
        {activeTab === 'risks_benefits' && (
          <div className="p-6 space-y-5 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Benefits */}
              <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2">
                <h4 className="font-bold text-emerald-950 uppercase tracking-wider">Anticipated Clinical Benefits</h4>
                <ul className="space-y-1.5 text-emerald-900">
                  {selectedConsent.benefits.map((b, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-emerald-600 font-bold">•</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Risks */}
              <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-2">
                <h4 className="font-bold text-amber-950 uppercase tracking-wider">Documented Risks & Side Effects</h4>
                <ul className="space-y-1.5 text-amber-900">
                  {selectedConsent.risks.map((r, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-amber-600 font-bold">•</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Alternatives */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider">Available Alternatives</h4>
              <ul className="space-y-1.5 text-slate-700">
                {selectedConsent.alternatives.map((alt, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-teal-600 font-bold">•</span>
                    <span>{alt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Tab 3: Formal Document */}
        {activeTab === 'formal_document' && (
          <div className="p-6 space-y-4 text-xs text-slate-700 leading-relaxed">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider">
                Attending Surgeon Clinical Rationale
              </h4>
              <p>{selectedConsent.clinicianExplanation}</p>
              <div className="grid grid-cols-2 gap-3 pt-2 text-[11px] text-slate-500">
                <div>
                  <strong>Preparation:</strong> {selectedConsent.preparation}
                </div>
                <div>
                  <strong>Recovery:</strong> {selectedConsent.recovery}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Signing Dialog Modal */}
      {showSignDialog && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Sign Digital Consent</h3>
                <p className="text-xs text-slate-500">{selectedConsent.procedureName}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              By typing your full legal name below, you confirm that you have reviewed the clinical details and plain-language explanation, had opportunity to ask questions, and consent to this procedure.
            </p>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-800">
                Full Legal Signature:
              </label>
              <input
                type="text"
                value={signatureName}
                onChange={(e) => setSignatureName(e.target.value)}
                className="w-full text-xs font-semibold text-slate-900 p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowSignDialog(false)}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleConsentSubmit}
                className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-xs"
              >
                Confirm & Electronically Sign
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Decline Dialog Modal */}
      {showDeclineDialog && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-800 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Decline Procedure</h3>
                <p className="text-xs text-slate-500">Record of Clinical Decision</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              You are choosing to decline <strong>{selectedConsent.procedureName}</strong>. Your choice will be documented in your medical record and Dr. Chen will discuss alternative surveillance with you.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowDeclineDialog(false)}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Back
              </button>
              <button
                onClick={handleDeclineSubmit}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs"
              >
                Confirm Decline
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
