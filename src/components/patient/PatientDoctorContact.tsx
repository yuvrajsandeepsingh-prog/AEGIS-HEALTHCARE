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
  Sparkles
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';

export const PatientDoctorContact: React.FC = () => {
  const patient = healthStore.getSelectedPatient();
  const [messages, setMessages] = useState<Array<{ id: string; sender: string; text: string; time: string; isMe: boolean }>>([
    {
      id: 'm1',
      sender: 'Dr. Alistair Chen, MD',
      text: 'Hello David, your discharge labs look very reassuring. The gallbladder pathology was completely benign. Remember to keep dressing dry and take your Ciprofloxacin as scheduled.',
      time: 'Oct 09, 15:30',
      isMe: false
    },
    {
      id: 'm2',
      sender: 'David Vance',
      text: 'Thank you Dr. Chen. Incisions look clean. I had mild nausea this morning after antibiotics but taking with food helped.',
      time: 'Oct 09, 17:10',
      isMe: true
    },
    {
      id: 'm3',
      sender: 'Dr. Alistair Chen, MD',
      text: 'Good to hear. Nausea is a known minor side effect of Cipro. Keep taking it with meals and stay hydrated. See you at our Day 10 clinic check on Oct 16.',
      time: 'Oct 09, 18:05',
      isMe: false
    }
  ]);
  const [newMsg, setNewMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailedText, setLastFailedText] = useState<string | null>(null);
  const activeRequestIdRef = React.useRef(0);

  const sendMessageToDoctor = async (text: string, isRetry: boolean = false) => {
    if (!text.trim()) return;

    setErrorMessage(null);
    setLastFailedText(null);
    setIsLoading(true);

    if (!isRetry) {
      const myMsg = {
        id: `msg_${Date.now()}`,
        sender: patient.name,
        text,
        time: 'Just now',
        isMe: true
      };
      setMessages((prev) => [...prev, myMsg]);
      setNewMsg('');
    }

    const reqId = ++activeRequestIdRef.current;

    try {
      const historyPayload = messages.map((m) => ({
        sender: m.sender,
        text: m.text,
        isMe: m.isMe
      }));

      const res = await fetch('/api/ai/doctor-conversation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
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
        const botMsgId = `msg_${Date.now() + 1}`;

        // Initialize placeholder message
        setMessages((prev) => [
          ...prev,
          {
            id: botMsgId,
            sender: 'Dr. Alistair Chen, MD',
            text: '',
            time: 'Replying...',
            isMe: false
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
                  setMessages((prev) =>
                    prev.map((m) => (m.id === botMsgId ? { ...m, text: streamedText, time: 'Replying...' } : m))
                  );
                } else if (parsed.type === 'done') {
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === botMsgId
                        ? {
                            ...m,
                            text: parsed.fullText || streamedText,
                            sender: parsed.doctorName || 'Dr. Alistair Chen, MD',
                            time: parsed.timestamp || 'Just now'
                          }
                        : m
                    )
                  );
                } else if (parsed.type === 'error') {
                  throw new Error(parsed.error || 'Physician service error.');
                }
              } catch {
                // partial json or ignore
              }
            }
          }
        }
      } else {
        const data = await res.json();
        if (reqId !== activeRequestIdRef.current) return;

        if (!data.success) {
          throw new Error(data.error || 'Failed to receive response from physician portal.');
        }

        setMessages((prev) => [
          ...prev,
          {
            id: `msg_${Date.now() + 1}`,
            sender: data.doctorName || 'Dr. Alistair Chen, MD',
            text: data.text,
            time: data.timestamp || 'Just now',
            isMe: false
          }
        ]);
      }
    } catch (err: any) {
      if (reqId === activeRequestIdRef.current) {
        console.error('Doctor conversation error:', err);
        setErrorMessage(err.message || "Unable to connect to Dr. Chen's clinical service.");
        setLastFailedText(text);
      }
    } finally {
      if (reqId === activeRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMsg.trim() || isLoading) return;
    sendMessageToDoctor(newMsg);
  };

  const quickPrompts = [
    'I had mild nausea after taking Ciprofloxacin. What should I do?',
    'Is it normal to have shoulder soreness or abdominal bloating today?',
    'When can I safely remove my incision dressing tapes?',
    'How often should I take Co-Codamol for wound discomfort?'
  ];

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
          <span>Permitted Post-Discharge Communication</span>
          <span>·</span>
          <span className="font-medium text-teal-700">Encrypted Direct Clinical Channel</span>
          <span>·</span>
          <span className="font-semibold text-indigo-700 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            Gemini Clinical Intelligence
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Doctor & Surgical Care Team Contact
        </h1>
        <p className="text-xs text-slate-600">
          Direct messaging with Dr. Alistair Chen, MD (General & Hepato-Pancreato-Biliary Surgery)
        </p>
      </div>

      {/* Chat Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col h-[560px]">
        {/* Recipient Header */}
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
              AC
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900">Dr. Alistair Chen, MD</h3>
              <p className="text-[11px] text-slate-500">Attending Surgeon · St. Jude Medical Center</p>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Active Care Window
          </span>
        </div>

        {/* Message Thread */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.isMe ? 'items-end' : 'items-start'}`}
            >
              <span className="text-[10px] text-slate-400 mb-1 px-1">
                {m.sender} · {m.time}
              </span>
              <div
                className={`max-w-md p-3.5 rounded-2xl text-xs leading-relaxed ${
                  m.isMe
                    ? 'bg-teal-600 text-white rounded-tr-xs'
                    : 'bg-slate-100 text-slate-800 rounded-tl-xs border border-slate-200/60 shadow-2xs'
                }`}
              >
                <p className="whitespace-pre-wrap">{m.text}</p>
              </div>
            </div>
          ))}

          {/* Typing / Reviewing Indicator */}
          {isLoading && (
            <div className="flex flex-col items-start animate-fade-in">
              <span className="text-[10px] text-slate-400 mb-1 px-1">
                Dr. Alistair Chen, MD · Reviewing
              </span>
              <div className="max-w-md p-3.5 rounded-2xl bg-slate-100 text-slate-700 rounded-tl-xs border border-slate-200/80 shadow-2xs flex items-center gap-2.5">
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
                <span className="text-[11px] font-medium text-slate-600">
                  Dr. Chen's clinical team is reviewing your chart and preparing a response...
                </span>
              </div>
            </div>
          )}

          {/* Error Banner with Retry */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-rose-900">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>Message delivery issue</span>
              </div>
              <p className="text-[11px] text-rose-700">{errorMessage}</p>
              {lastFailedText && (
                <button
                  type="button"
                  onClick={() => sendMessageToDoctor(lastFailedText, true)}
                  disabled={isLoading}
                  className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold rounded-lg inline-flex items-center gap-1.5 shadow-2xs transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Retry Message</span>
                </button>
              )}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Question Suggestions */}
        <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto text-[11px] scrollbar-none">
          <span className="text-slate-400 shrink-0 font-medium text-[10px] uppercase">Quick ask:</span>
          {quickPrompts.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => sendMessageToDoctor(q)}
              disabled={isLoading}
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
            placeholder={isLoading ? "Dr. Chen is replying..." : "Type your message or question for Dr. Chen..."}
            value={newMsg}
            onChange={(e) => setNewMsg(e.target.value)}
            disabled={isLoading}
            className="flex-1 text-xs text-slate-800 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:bg-white outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!newMsg.trim() || isLoading}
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
