import React, { useState, useMemo } from 'react';
import {
  Clock,
  Calendar,
  Pill,
  FlaskConical,
  Activity,
  Compass,
  ShieldCheck,
  ClipboardList,
  Eye,
  Search,
  Filter,
  ArrowUpDown,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  Info,
  Sparkles,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import {
  buildPatientCareTimeline,
  TimelineItem,
  TimelineCategory
} from '../../services/careTimelineService';
import { UserRole } from '../../types';
import { PatientTab } from '../layout/PatientSidebar';
import { useLanguage } from '../../context/LanguageContext';

interface SmartCareTimelineProps {
  patientId?: string;
  userRole?: UserRole;
  onNavigateToTab?: (tab: PatientTab) => void;
  className?: string;
  focusedRecordId?: string | null;
  onClearFocus?: () => void;
}

type SortOrder = 'newest' | 'oldest';

export const SmartCareTimeline: React.FC<SmartCareTimelineProps> = ({
  patientId,
  userRole,
  onNavigateToTab,
  className = '',
  focusedRecordId = null,
  onClearFocus
}) => {
  const { t, language } = useLanguage();
  const [, setStoreTick] = useState(0);

  // Subscribe to store updates (e.g. when patient logs check-in or dose)
  React.useEffect(() => {
    const unsubscribe = healthStore.subscribe(() => {
      setStoreTick((t) => t + 1);
    });
    return unsubscribe;
  }, []);

  const activePatient = healthStore.getSelectedPatient();
  const currentSession = healthStore.getCurrentSession();
  const effectiveRole: UserRole = userRole || currentSession?.user.role || 'patient';
  const effectivePatientId = patientId || activePatient.id;
  const effectivePatient =
    healthStore.getPatients().find((p) => p.id === effectivePatientId) || activePatient;
  const normalizedMrn = (effectivePatient.mrn || '').replace(/^#+/, '');

  // Build authorized timeline events
  const timelineItems = useMemo(() => {
    return buildPatientCareTimeline(effectivePatientId, effectiveRole, currentSession?.user.id);
  }, [effectivePatientId, effectiveRole, currentSession]);

  // Filtering & Sorting State
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [showConflictsOnly, setShowConflictsOnly] = useState<boolean>(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  // Direct record focus: expand, scroll into view, and temporarily highlight matching timeline entry
  React.useEffect(() => {
    if (!focusedRecordId) return;
    const match = timelineItems.find(
      (item) =>
        item.id === focusedRecordId ||
        item.id.includes(focusedRecordId) ||
        item.sourceRef.toLowerCase().includes(focusedRecordId.toLowerCase())
    );
    if (match) {
      setSelectedCategory('all');
      setSearchQuery('');
      setShowConflictsOnly(false);
      setExpandedItemId(match.id);
      setHighlightedId(match.id);
      const scrollTimer = window.setTimeout(() => {
        const el = document.getElementById(`timeline-entry-${match.id}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 150);
      const clearTimer = window.setTimeout(() => {
        setHighlightedId(null);
      }, 4500);
      return () => {
        window.clearTimeout(scrollTimer);
        window.clearTimeout(clearTimer);
      };
    }
  }, [focusedRecordId, timelineItems]);

  // Categories count calculation
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: timelineItems.length,
      appointment: 0,
      medication: 0,
      lab_report: 0,
      wellbeing_checkin: 0,
      journey_milestone: 0,
      consent_procedure: 0
    };

    timelineItems.forEach((item) => {
      if (counts[item.category] !== undefined) {
        counts[item.category]++;
      }
    });

    return counts;
  }, [timelineItems]);

  // Filter & Sort Items
  const filteredItems = useMemo(() => {
    let result = [...timelineItems];

    // Category filter
    if (selectedCategory !== 'all') {
      if (selectedCategory === 'recovery') {
        result = result.filter(
          (i) => i.category === 'wellbeing_checkin' || i.category === 'vital_sign'
        );
      } else {
        result = result.filter((i) => i.category === selectedCategory);
      }
    }

    // Conflicts only filter
    if (showConflictsOnly) {
      result = result.filter((i) => !!i.conflictingInfo);
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.summary.toLowerCase().includes(q) ||
          i.sourceRef.toLowerCase().includes(q) ||
          (i.recordedBy && i.recordedBy.toLowerCase().includes(q))
      );
    }

    // Chronological sorting
    result.sort((a, b) => {
      const timeA = a.rawDate.getTime();
      const timeB = b.rawDate.getTime();
      if (sortOrder === 'newest') {
        return timeB - timeA;
      }
      return timeA - timeB;
    });

    return result;
  }, [timelineItems, selectedCategory, showConflictsOnly, searchQuery, sortOrder]);

  // Get icon and color scheme by category
  const getCategoryTheme = (category: TimelineCategory) => {
    switch (category) {
      case 'appointment':
        return {
          icon: Calendar,
          bgColor: 'bg-blue-50',
          textColor: 'text-blue-800',
          borderColor: 'border-blue-200',
          dotBg: 'bg-blue-600',
          badgeBg: 'bg-blue-100/80 text-blue-900'
        };
      case 'medication':
        return {
          icon: Pill,
          bgColor: 'bg-teal-50',
          textColor: 'text-teal-800',
          borderColor: 'border-teal-200',
          dotBg: 'bg-teal-600',
          badgeBg: 'bg-teal-100/80 text-teal-900'
        };
      case 'lab_report':
        return {
          icon: FlaskConical,
          bgColor: 'bg-emerald-50',
          textColor: 'text-emerald-800',
          borderColor: 'border-emerald-200',
          dotBg: 'bg-emerald-600',
          badgeBg: 'bg-emerald-100/80 text-emerald-900'
        };
      case 'wellbeing_checkin':
      case 'vital_sign':
        return {
          icon: Activity,
          bgColor: 'bg-amber-50',
          textColor: 'text-amber-900',
          borderColor: 'border-amber-200',
          dotBg: 'bg-amber-600',
          badgeBg: 'bg-amber-100/80 text-amber-900'
        };
      case 'journey_milestone':
        return {
          icon: Compass,
          bgColor: 'bg-purple-50',
          textColor: 'text-purple-800',
          borderColor: 'border-purple-200',
          dotBg: 'bg-purple-600',
          badgeBg: 'bg-purple-100/80 text-purple-900'
        };
      case 'consent_procedure':
        return {
          icon: ShieldCheck,
          bgColor: 'bg-indigo-50',
          textColor: 'text-indigo-800',
          borderColor: 'border-indigo-200',
          dotBg: 'bg-indigo-600',
          badgeBg: 'bg-indigo-100/80 text-indigo-900'
        };
      default:
        return {
          icon: ClipboardList,
          bgColor: 'bg-slate-50',
          textColor: 'text-slate-800',
          borderColor: 'border-slate-200',
          dotBg: 'bg-slate-600',
          badgeBg: 'bg-slate-100 text-slate-800'
        };
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 1. Timeline Header & Summary */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200/80 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center flex-wrap gap-2 text-xs text-[#626B73] mb-1">
              <span className="font-semibold text-[#287C73]">Longitudinal Record</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">MRN #{normalizedMrn}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#1D1D1F] font-medium capitalize">
                {effectivePatient.admissionStatus === 'admitted'
                  ? `Inpatient${effectivePatient.roomNumber ? ` · ${effectivePatient.roomNumber}` : ''}`
                  : effectivePatient.admissionStatus === 'post_discharge'
                  ? 'Post-Discharge Home Care'
                  : effectivePatient.admissionStatus.replace(/_/g, ' ')}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#1D1D1F] flex items-center flex-wrap gap-2.5">
              <span>{t('timeline.title', 'Smart Care Timeline')}</span>
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-[#E7F2EE] text-[#287C73] border border-[#CFE3DC]">
                {t('common.verified', 'Verified Clinical History')}
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-[#626B73] mt-1 max-w-3xl">
              {t('timeline.subtitle', 'A complete, chronological overview of hospital admissions, diagnostic reports, medication administration, doctor appointments, and daily recovery progress.')}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-bold text-stone-700 bg-stone-100 px-3 py-1.5 rounded-xl border border-stone-200">
              {filteredItems.length} Total Events
            </span>
          </div>
        </div>

        {/* 2. Filter Pills & Controls Bar */}
        <div className="pt-3 border-t border-stone-100 space-y-3">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
            {[
              { id: 'all', label: t('timeline.filter_all', 'All Events'), count: categoryCounts.all },
              { id: 'appointment', label: t('timeline.filter_appt', 'Appointments'), count: categoryCounts.appointment },
              { id: 'medication', label: t('timeline.filter_meds', 'Medications & MAR'), count: categoryCounts.medication },
              { id: 'lab_report', label: t('timeline.filter_reports', 'Lab Reports'), count: categoryCounts.lab_report },
              { id: 'recovery', label: t('timeline.filter_recovery', 'Recovery Progress'), count: (categoryCounts.wellbeing_checkin || 0) + (categoryCounts.vital_sign || 0) },
              { id: 'journey_milestone', label: t('timeline.filter_journey', 'Hospital Journey'), count: categoryCounts.journey_milestone },
              { id: 'consent_procedure', label: t('timeline.filter_consents', 'Consents & Procedures'), count: categoryCounts.consent_procedure }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-teal-700 text-white shadow-2xs'
                    : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200/70'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    selectedCategory === cat.id
                      ? 'bg-white/20 text-white'
                      : 'bg-stone-200 text-stone-700'
                  }`}
                >
                  {cat.count || 0}
                </span>
              </button>
            ))}
          </div>

          {/* Search, Sort, and Conflicts Filter Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('timeline.search_placeholder', 'Search timeline by keyword, doctor, or reference ID...')}
                className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200/80 rounded-xl text-xs text-stone-900 placeholder:text-stone-400 focus:outline-teal-600"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-600"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Sort Order & Conflict Filter Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowConflictsOnly((prev) => !prev)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
                  showConflictsOnly
                    ? 'bg-amber-100 text-amber-950 border-amber-300'
                    : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                <span>{t('timeline.conflicts_only', 'Conflicts Only')}</span>
              </button>

              <div className="flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200 text-xs font-semibold">
                <button
                  onClick={() => setSortOrder('newest')}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    sortOrder === 'newest'
                      ? 'bg-white text-stone-900 shadow-2xs font-bold'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {t('timeline.sort_newest', 'Newest First')}
                </button>
                <button
                  onClick={() => setSortOrder('oldest')}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    sortOrder === 'oldest'
                      ? 'bg-white text-stone-900 shadow-2xs font-bold'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {t('timeline.sort_oldest', 'Oldest First')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Timeline Feed */}
      {filteredItems.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-stone-200 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
            <Clock className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-stone-800 text-sm">No timeline events found</h3>
          <p className="text-xs text-stone-500 max-w-md mx-auto">
            No care records match your selected category filter or search query. Try clearing filters or searching for a different term.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
              setShowConflictsOnly(false);
            }}
            className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-xl shadow-2xs transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="relative pl-4 sm:pl-8 space-y-6 before:content-[''] before:absolute before:left-3 sm:before:left-5 before:top-3 before:bottom-3 before:w-0.5 before:bg-stone-200">
          {filteredItems.map((item) => {
            const theme = getCategoryTheme(item.category);
            const IconComponent = theme.icon;
            const isExpanded = expandedItemId === item.id;
            const isHighlighted = highlightedId === item.id;

            return (
              <div key={item.id} id={`timeline-entry-${item.id}`} className="relative group scroll-mt-24">
                {/* Node Dot on Vertical Line */}
                <div
                  className={`absolute -left-4 sm:-left-8 top-4 w-6 h-6 rounded-full border-2 border-white ${theme.dotBg} text-white flex items-center justify-center shadow-2xs z-10 transition-transform group-hover:scale-110`}
                >
                  <IconComponent className="w-3 h-3 text-white" />
                </div>

                {/* Event Card */}
                <div
                  className={`bg-white rounded-2xl border ${
                    isHighlighted
                      ? 'border-[#287C73] ring-2 ring-[#287C73]/30 shadow-md'
                      : item.conflictingInfo
                      ? 'border-amber-300 shadow-xs'
                      : 'border-stone-200/80 shadow-2xs'
                  } p-4 sm:p-5 transition-all hover:border-teal-300 hover:shadow-xs space-y-3`}
                >
                  {isHighlighted && (
                    <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#E7F2EE] border border-[#CFE3DC] text-xs font-medium text-[#287C73]">
                      <span>Focused record selected for review</span>
                      {onClearFocus && (
                        <button
                          type="button"
                          onClick={onClearFocus}
                          className="underline hover:text-[#1F655D] cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  )}
                  {/* Header Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${theme.bgColor} ${theme.textColor} ${theme.borderColor}`}>
                        {item.categoryLabel}
                      </span>

                      {item.status && (
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                            item.statusSeverity === 'warning' || item.statusSeverity === 'critical'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : item.statusSeverity === 'success'
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                              : 'bg-stone-100 text-stone-700 border border-stone-200'
                          }`}
                        >
                          {item.status}
                        </span>
                      )}

                      {item.dateUnavailable && (
                        <span className="text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                          Date Pending
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-stone-500 font-medium">
                      <Clock className="w-3.5 h-3.5 text-stone-400" />
                      <span>{item.formattedDate}</span>
                    </div>
                  </div>

                  {/* Title & Short Summary */}
                  <div>
                    <h3 className="font-bold text-stone-900 text-sm sm:text-base flex items-center gap-2">
                      <span>{item.title}</span>
                    </h3>
                    <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>

                  {/* Conflicting Data Banner if applicable */}
                  {item.conflictingInfo && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-semibold flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-amber-900">Conflicting Information Flagged</div>
                        <div className="text-amber-800 text-[11px] font-medium leading-relaxed">
                          {item.conflictingInfo}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* AI Takeaway Tag if applicable */}
                  {item.isAiGeneratedExplanation && item.aiTakeaway && (
                    <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-950 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-indigo-900 text-[11px] uppercase tracking-wider">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                        <span>AI Plain-Language Summary (Informational Only)</span>
                      </div>
                      <p className="text-indigo-900 text-xs leading-relaxed">
                        {item.aiTakeaway}
                      </p>
                    </div>
                  )}

                  {/* Footer Row: Source Ref, Recorded By, & Expand Button */}
                  <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[11px] text-stone-600 font-medium bg-stone-100 px-2 py-0.5 rounded border border-stone-200">
                        {item.sourceRef}
                      </span>
                      {item.recordedBy && (
                        <span>By: <strong className="text-stone-800">{item.recordedBy}</strong></span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {item.targetTab && onNavigateToTab && (
                        <button
                          onClick={() => onNavigateToTab(item.targetTab!)}
                          className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-semibold text-xs flex items-center gap-1.5 transition-colors border border-teal-200/70"
                        >
                          <span>View Original Record</span>
                          <ExternalLink className="w-3.5 h-3.5 text-teal-700" />
                        </button>
                      )}

                      <button
                        onClick={() => setExpandedItemId(isExpanded ? null : item.id)}
                        className="px-2.5 py-1.5 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-100 font-medium text-xs flex items-center gap-1 transition-colors"
                      >
                        <span>{isExpanded ? 'Less' : 'Details'}</span>
                        {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Detail Panel */}
                  {isExpanded && (
                    <div className="pt-3 border-t border-stone-200/80 bg-stone-50/80 p-4 rounded-xl space-y-2.5 text-xs text-stone-700 animate-in fade-in duration-150">
                      <div className="font-bold text-stone-900 uppercase tracking-wider text-[10px]">
                        Full Event Metadata & Audit Trace
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                        <div><strong className="text-stone-800">Event ID:</strong> <span className="font-mono">{item.id}</span></div>
                        <div><strong className="text-stone-800">Category:</strong> {item.categoryLabel}</div>
                        <div><strong className="text-stone-800">Timestamp:</strong> {item.timestamp || 'Unspecified'}</div>
                        <div><strong className="text-stone-800">User Access Level:</strong> {effectiveRole.toUpperCase()} Authorized</div>
                      </div>
                      <p className="text-stone-600 text-xs leading-relaxed pt-1">
                        {item.summary}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
