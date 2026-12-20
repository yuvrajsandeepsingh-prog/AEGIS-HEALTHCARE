import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Sparkles,
  Bot,
  FileCheck2,
  Send,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  BookOpen,
  Info,
  RefreshCw,
  Clock,
  AlertTriangle,
  RotateCcw,
  Minus
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { useLanguage } from '../../context/LanguageContext';

interface AiMedicalDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onMinimize?: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  sources?: string[];
  model?: string;
  timestamp: string;
}

export const AiMedicalDrawer: React.FC<AiMedicalDrawerProps> = ({ isOpen, onClose, onMinimize }) => {
  const { t, language } = useLanguage();
  const currentUser = healthStore.getCurrentUser();
  const patient = healthStore.getSelectedPatient();
  const reports = healthStore.getReports(patient.id);

  const [activeTab, setActiveTab] = useState<'clinical_summary' | 'verified_sources' | 'ask_ai'>('ask_ai');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_welcome',
      sender: 'ai',
      text: `Hello ${currentUser.name}. I am your AegisHealth Clinical AI Assistant. You can ask me about your medications, schedule, stock refills, post-op recovery instructions, or recent laboratory reports.`,
      sources: ['DOC-LAB-2026-88102', 'RX-2026-88192'],
      timestamp: 'Just now'
    }
  ]);
  const [queryInput, setQueryInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null);

  // Request counter to prevent stale async responses from overwriting newer user turns
  const activeRequestIdRef = useRef<number>(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (activeTab === 'ask_ai' && isOpen) {
      scrollToBottom();
    }
  }, [chatMessages, isLoading, activeTab, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Asynchronous API call to real server-side Gemini integration
  const executeQuery = async (userText: string, isRetry: boolean = false) => {
    if (!userText.trim()) return;

    setErrorMessage(null);
    setLastFailedMessage(null);
    setIsLoading(true);

    // If it's a new message (not a retry), add it to conversation history
    if (!isRetry) {
      const newUserMsg: ChatMessage = {
        id: `user_${Date.now()}`,
        sender: 'user',
        text: userText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages((prev) => [...prev, newUserMsg]);
      setQueryInput('');
    }

    const currentRequestId = ++activeRequestIdRef.current;

    try {
      // Build clean history for server without duplicate IDs
      const historyPayload = chatMessages.map((m) => ({
        sender: m.sender,
        text: m.text
      }));

      const res = await fetch('/api/ai/patient-assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: userText,
          history: historyPayload,
          patientId: patient.id,
          stream: true
        })
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with status ${res.status}`);
      }

      if (res.body && res.headers.get('content-type')?.includes('text/event-stream')) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let buffer = '';
        let streamedText = '';
        const botMsgId = `ai_${Date.now()}`;

        // Initialize placeholder
        setChatMessages((prev) => [
          ...prev,
          {
            id: botMsgId,
            sender: 'ai',
            text: '',
            sources: [],
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('data: ')) {
              const dataStr = trimmed.slice(6);
              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.type === 'chunk' && parsed.text) {
                  streamedText += parsed.text;
                  setChatMessages((prev) =>
                    prev.map((m) => (m.id === botMsgId ? { ...m, text: streamedText } : m))
                  );
                } else if (parsed.type === 'done') {
                  setChatMessages((prev) =>
                    prev.map((m) =>
                      m.id === botMsgId
                        ? {
                            ...m,
                            text: parsed.fullText || streamedText,
                            sources: Array.isArray(parsed.sources) ? parsed.sources : [],
                            model: parsed.model
                          }
                        : m
                    )
                  );
                } else if (parsed.type === 'error') {
                  throw new Error(parsed.error || 'Clinical service error.');
                }
              } catch {
                // partial or ignore
              }
            }
          }
        }
      } else {
        const data = await res.json();
        // Guard against race conditions: if a newer request was dispatched, discard this stale response
        if (currentRequestId !== activeRequestIdRef.current) {
          return;
        }

        if (!data.success) {
          throw new Error(data.error || 'Server error.');
        }

        const newAiMsg: ChatMessage = {
          id: `ai_${Date.now()}`,
          sender: 'ai',
          text: data.text,
          sources: Array.isArray(data.sources) ? data.sources : [],
          model: data.model,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setChatMessages((prev) => [...prev, newAiMsg]);
      }
    } catch (err: any) {
      if (currentRequestId === activeRequestIdRef.current) {
        console.error('Failed to get AI assistant response:', err);
        setErrorMessage(err.message || 'Unable to connect to the medical AI assistant.');
        setLastFailedMessage(userText);
      }
    } finally {
      if (currentRequestId === activeRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  };

  const handleSendQuery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryInput.trim() || isLoading) return;
    executeQuery(queryInput);
  };

  const handleRetry = () => {
    if (lastFailedMessage && !isLoading) {
      executeQuery(lastFailedMessage, true);
    }
  };

  const sampleQuestions = [
    'Meri next medicine kab leni hai?',
    'Mere paas medicine kitni bachi hai?',
    'Meri last report ka summary batao.',
    'Mera next follow-up kab hai?',
    'Mujhe kal se zyada discomfort feel ho raha hai.'
  ];

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="AegisHealth AI Medical Assistant"
    >
      <div
        className="absolute inset-0 bg-[#1D1D1F]/30 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <div className="w-screen max-w-lg bg-white shadow-2xl border-l border-[#E2E8ED] flex flex-col">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-[#E2E8ED] flex items-center justify-between bg-[#FFFFFF]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#287C73] text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-[#1D1D1F] text-base leading-tight truncate">
                  AI Medical Assistant
                </h3>
                <p className="text-xs text-[#626B73] truncate">
                  Grounded in records for {patient.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {onMinimize && (
                <button
                  type="button"
                  onClick={onMinimize}
                  aria-label="Minimize AI assistant"
                  title="Minimize"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close AI assistant"
                title="Close"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Sub Navigation */}
          <div className="flex items-center p-1.5 bg-[#F5F5F7] border-b border-[#E2E8ED] text-xs gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('ask_ai')}
              className={`flex-1 py-2 rounded-lg font-medium transition-colors text-center cursor-pointer ${
                activeTab === 'ask_ai' ? 'bg-white text-[#287C73] font-semibold shadow-2xs' : 'text-[#626B73] hover:text-[#1D1D1F]'
              }`}
            >
              {t('ai.tab_ask', 'Interactive Chat')}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('clinical_summary')}
              className={`flex-1 py-2 rounded-lg font-medium transition-colors text-center cursor-pointer ${
                activeTab === 'clinical_summary' ? 'bg-white text-[#287C73] font-semibold shadow-2xs' : 'text-[#626B73] hover:text-[#1D1D1F]'
              }`}
            >
              {t('ai.tab_summary', 'Clinical Trajectory')}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('verified_sources')}
              className={`flex-1 py-2 rounded-lg font-medium transition-colors text-center cursor-pointer ${
                activeTab === 'verified_sources' ? 'bg-white text-[#287C73] font-semibold shadow-2xs' : 'text-[#626B73] hover:text-[#1D1D1F]'
              }`}
            >
              {t('ai.tab_sources', 'Verified Citations')}
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs">
            {activeTab === 'ask_ai' && (
              <div className="flex flex-col h-full space-y-4">
                {/* Messages Container */}
                <div className="flex-1 space-y-3.5">
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-3.5 rounded-2xl leading-relaxed transition-all text-sm ${
                        msg.sender === 'user'
                          ? 'bg-[#287C73] text-white ml-8 rounded-tr-xs'
                          : 'bg-[#F5F5F7] text-[#1D1D1F] mr-8 rounded-tl-xs border border-[#E2E8ED]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] mb-1 opacity-75">
                        <span className="font-semibold">{msg.sender === 'user' ? 'You' : 'AegisHealth Assistant'}</span>
                        <span>{msg.timestamp}</span>
                      </div>

                      <p className="whitespace-pre-wrap">{msg.text}</p>

                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-2.5 pt-2 border-t border-[#E2E8ED] flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="opacity-75 flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#287C73]" />
                            Grounded in:
                          </span>
                          {msg.sources.map((src, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setActiveTab('verified_sources')}
                              className="font-mono font-semibold bg-white text-[#1D1D1F] hover:text-[#287C73] px-2 py-0.5 rounded border border-[#E2E8ED] transition-colors cursor-pointer"
                              title="Click to view original record"
                            >
                              [{src}]
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Loading State Indicator */}
                  {isLoading && (
                    <div className="p-3.5 rounded-2xl bg-[#F5F5F7] text-[#1D1D1F] mr-8 rounded-tl-xs border border-[#E2E8ED] flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg bg-[#E7F2EE] text-[#287C73] flex items-center justify-center shrink-0">
                        <Bot className="w-4 h-4 animate-spin" />
                      </div>
                      <div className="text-xs">
                        <span className="font-semibold block text-[#1D1D1F]">Reviewing your records...</span>
                        <span className="text-[#626B73]">Checking prescriptions, dosages & verified reports</span>
                      </div>
                    </div>
                  )}

                  {/* Error State Banner with Retry */}
                  {errorMessage && (
                    <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 mr-4 rounded-tl-xs space-y-2">
                      <div className="flex items-center gap-2 font-semibold text-xs">
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>Unable to generate response</span>
                      </div>
                      <p className="text-xs text-rose-700">{errorMessage}</p>
                      {lastFailedMessage && (
                        <button
                          type="button"
                          onClick={handleRetry}
                          disabled={isLoading}
                          className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Retry Question</span>
                        </button>
                      )}
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Sample Prompt Shortcuts */}
                <div className="pt-2 border-t border-[#E2E8ED]">
                  <span className="text-[11px] font-semibold text-[#626B73] block mb-2">
                    {t('ai.suggested', 'Suggested Questions')}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {sampleQuestions.map((q, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => executeQuery(q)}
                        disabled={isLoading}
                        className="text-xs px-3 py-1.5 bg-[#F5F5F7] hover:bg-[#E7F2EE] hover:text-[#287C73] border border-[#E2E8ED] rounded-xl text-[#1D1D1F] transition-colors text-left cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Query Input Box */}
                <form onSubmit={handleSendQuery} className="pt-2 flex items-center gap-2">
                  <input
                    type="text"
                    placeholder={t('ai.input_placeholder', 'Ask about your medicine timing, stock, lab reports, or recovery...')}
                    value={queryInput}
                    onChange={(e) => setQueryInput(e.target.value)}
                    disabled={isLoading}
                    className="flex-1 min-h-[44px] px-3.5 py-2.5 text-sm text-[#1D1D1F] bg-white border border-[#E2E8ED] rounded-xl focus:ring-2 focus:ring-[#287C73] focus:border-[#287C73] outline-none disabled:bg-[#F5F5F7]"
                  />
                  <button
                    type="submit"
                    disabled={isLoading || !queryInput.trim()}
                    aria-label="Send question"
                    className="inline-flex items-center justify-center w-11 h-11 bg-[#287C73] hover:bg-[#1F655D] disabled:opacity-50 text-white rounded-xl transition-colors cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'clinical_summary' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <ShieldCheck className="w-4 h-4 text-teal-600" />
                    <span>Synthesized Clinical Trajectory</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">
                    Patient David Vance (52M) underwent uncomplicated 4-port laparoscopic cholecystectomy for biliary colic on 2026-10-07. Gallbladder pathology demonstrated chronic cholecystitis with gallstones, completely benign <span className="font-mono text-teal-700 font-semibold">[DOC-PATH-2026-0918]</span>.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-teal-50/50 border border-teal-200 space-y-2">
                  <div className="font-bold text-teal-950">Laboratory & Imaging Concordance</div>
                  <p className="text-teal-900 leading-relaxed">
                    • <strong>Liver Function:</strong> Total Bilirubin normalized to 1.1 mg/dL (pre-op peak 2.8 mg/dL) <span className="font-mono text-teal-800 font-semibold">[DOC-LAB-2026-88102]</span>.<br />
                    • <strong>Biliary Anatomy:</strong> Intraoperative fluoroscopy demonstrated free duodenal contrast transit with zero residual choledocholithiasis <span className="font-mono text-teal-800 font-semibold">[DOC-RAD-2026-44019]</span>.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 space-y-2">
                  <div className="font-bold text-amber-950">Medication Safety Flags</div>
                  <p className="text-amber-900 leading-relaxed">
                    • <strong>Supply Alert:</strong> Co-Codamol (Acetaminophen/Codeine) supply is low (4 tablets remaining, ~1.3 days supply).<br />
                    • <strong>Allergy Guard:</strong> Penicillin class documented allergy (rash). Cephalosporin/beta-lactam avoidance active in EHR.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'verified_sources' && (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
                  <Info className="w-3.5 h-3.5 inline mr-1 text-slate-400" />
                  Every medical claim made by the assistant is grounded with direct, tamper-proof references to original laboratory, surgical, or pathology reports.
                </div>

                {reports.map((r) => (
                  <div key={r.id} className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{r.title}</span>
                      <span className="font-mono text-[10px] text-teal-700 font-bold bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                        {r.sourceDocRef}
                      </span>
                    </div>
                    <p className="text-slate-600 text-[11px] line-clamp-2">{r.impression}</p>
                    <div className="text-[10px] text-slate-400 pt-1 flex items-center justify-between">
                      <span>{r.department}</span>
                      <span>Sign-off: {r.signoffDoctor.split('·')[0]}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer notice */}
          <div className="px-4 py-3 border-t border-[#E2E8ED] bg-[#F5F5F7] text-center">
            <p className="text-[11px] text-[#626B73]">
              AI-generated guidance for informational support only — always confirm treatment changes with your care team.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
