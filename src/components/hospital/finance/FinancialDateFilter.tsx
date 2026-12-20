import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Filter,
  CheckCircle2,
  ChevronDown
} from 'lucide-react';
import { healthStore } from '../../../services/healthStore';

export type DateFilterPeriod =
  | 'today'
  | 'yesterday'
  | 'week'
  | 'last_week'
  | 'month'
  | 'last_month'
  | 'quarter'
  | 'year'
  | 'all'
  | 'custom';

interface FinancialDateFilterProps {
  period: DateFilterPeriod;
  customStart: string;
  customEnd: string;
  onFilterChange: (period: DateFilterPeriod, customStart?: string, customEnd?: string) => void;
}

export const FinancialDateFilter: React.FC<FinancialDateFilterProps> = ({
  period,
  customStart,
  customEnd,
  onFilterChange
}) => {
  const simDate = healthStore.getSimulatedDate();
  const simDateObj = new Date(`${simDate}T12:00:00Z`);
  const yesterdayObj = new Date(simDateObj.getTime() - 24 * 60 * 60 * 1000);
  const weekStartObj = new Date(simDateObj.getTime() - 6 * 24 * 60 * 60 * 1000);
  const fmtShort = (d: Date) =>
    new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' }).format(d);
  const defaultMonthStart = `${simDate.slice(0, 7)}-01`;

  const [showCustomModal, setShowCustomModal] = useState(false);
  const [startDate, setStartDate] = useState(customStart || defaultMonthStart);
  const [endDate, setEndDate] = useState(customEnd || simDate);

  const options: Array<{ id: DateFilterPeriod; label: string; badge?: string }> = [
    { id: 'today', label: 'Today', badge: fmtShort(simDateObj) },
    { id: 'yesterday', label: 'Yesterday', badge: fmtShort(yesterdayObj) },
    { id: 'week', label: 'This Week', badge: `${fmtShort(weekStartObj)}–${fmtShort(simDateObj)}` },
    { id: 'last_week', label: 'Last Week' },
    { id: 'month', label: 'This Month', badge: 'Oct 2026' },
    { id: 'last_month', label: 'Last Month', badge: 'Sep 2026' },
    { id: 'quarter', label: 'This Q4', badge: 'Oct–Dec' },
    { id: 'year', label: 'This Year', badge: simDate.slice(0, 4) },
    { id: 'all', label: 'All Time' },
    { id: 'custom', label: 'Custom Range' }
  ];

  const handleSelect = (selectedPeriod: DateFilterPeriod) => {
    if (selectedPeriod === 'custom') {
      setShowCustomModal(true);
    } else {
      setShowCustomModal(false);
      onFilterChange(selectedPeriod);
    }
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange('custom', startDate, endDate);
    setShowCustomModal(false);
  };

  const getActiveLabel = () => {
    const opt = options.find((o) => o.id === period);
    if (period === 'custom') {
      return `Custom: ${startDate} to ${endDate}`;
    }
    return `${opt?.label || ''} (${opt?.badge || ''})`;
  };

  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
          <Calendar className="w-4 h-4" />
        </div>
        <div>
          <span className="text-xs font-bold text-slate-900 block leading-tight">Financial Timeline Filter</span>
          <span className="text-[11px] text-slate-500 block">
            Selected Window: <strong className="text-indigo-600 font-semibold">{getActiveLabel()}</strong>
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl text-xs overflow-x-auto max-w-full">
        {options.map((opt) => (
          <button
            key={opt.id}
            onClick={() => handleSelect(opt.id)}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap flex items-center gap-1 ${
              period === opt.id
                ? 'bg-indigo-600 text-white shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <span>{opt.label}</span>
            {opt.badge && (
              <span className={`text-[10px] px-1.5 py-0.2 rounded-sm ${
                period === opt.id ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-200 text-slate-600'
              }`}>
                {opt.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Custom Date Modal / Dropdown Picker */}
      {showCustomModal && (
        <form onSubmit={handleApplyCustom} className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl flex flex-wrap items-center gap-2 text-xs animate-in fade-in w-full md:w-auto">
          <span className="font-semibold text-indigo-900">From:</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="bg-white border border-slate-200 rounded-md px-2 py-1 text-slate-800"
          />
          <span className="font-semibold text-indigo-900">To:</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="bg-white border border-slate-200 rounded-md px-2 py-1 text-slate-800"
          />
          <button
            type="submit"
            className="px-3 py-1 bg-indigo-600 text-white rounded-md font-semibold hover:bg-indigo-700"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={() => setShowCustomModal(false)}
            className="px-2 py-1 text-slate-500 hover:text-slate-700"
          >
            Cancel
          </button>
        </form>
      )}
    </div>
  );
};
