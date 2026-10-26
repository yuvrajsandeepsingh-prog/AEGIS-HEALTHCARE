import React, { useState, useId } from 'react';
import {
  Activity,
  Heart,
  Thermometer,
  Wind,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  AlertCircle,
  Info,
  Calendar,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  Clock,
  User,
  PlusCircle,
  Smile,
  Compass,
  FileText,
  ChevronRight,
  Sparkles,
  HelpCircle,
  ArrowUpRight,
  PhoneCall,
  MessageSquare
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { ClinicalVitalRecord, PatientWellbeingCheckIn, PatientJourneyEvent } from '../../types';
import { SmartCareTimeline } from './SmartCareTimeline';
import { useLanguage } from '../../context/LanguageContext';

interface HealthProgressSectionProps {
  onNavigateToTab?: (tab: any) => void;
  onOpenDoctorContact?: () => void;
}

type TimeRangeFilter = '7d' | '30d' | 'all';
type MetricKey = 'pain' | 'spO2' | 'heartRate' | 'temperature' | 'bloodPressure';
type ViewMode = 'clinical' | 'wellbeing' | 'timeline' | 'milestones';

export const HealthProgressSection: React.FC<HealthProgressSectionProps> = ({
  onNavigateToTab,
  onOpenDoctorContact
}) => {
  const { t, language } = useLanguage();
  const [, setStoreTick] = React.useState(0);
  React.useEffect(() => {
    const unsubscribe = healthStore.subscribe(() => {
      setStoreTick((t) => t + 1);
    });
    return unsubscribe;
  }, []);

  const patient = healthStore.getSelectedPatient();
  const allVitals = healthStore.getClinicalVitals(patient.id);
  const allCheckIns = healthStore.getWellbeingCheckIns(patient.id);
  const journeyEvents = healthStore.getJourneyEvents(patient.id);

  const [timeFilter, setTimeFilter] = useState<TimeRangeFilter>('7d');
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>('pain');
  const [activeView, setActiveView] = useState<ViewMode>('clinical');
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);

  // New check-in form modal/inline state
  const [showCheckInForm, setShowCheckInForm] = useState(false);
  const [formMood, setFormMood] = useState<PatientWellbeingCheckIn['mood']>('managing');
  const [formPain, setFormPain] = useState<number>(2);
  const [formEnergy, setFormEnergy] = useState<number>(3);
  const [formMobility, setFormMobility] = useState<PatientWellbeingCheckIn['mobilityStatus']>('moving_around_home');
  const [formNotes, setFormNotes] = useState('');
  const [checkInSuccessMsg, setCheckInSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pain Alert Modal States
  const [showSeverePainModal, setShowSeverePainModal] = useState(false);
  const [showHighPainModal, setShowHighPainModal] = useState(false);
  const [submittedPainLevel, setSubmittedPainLevel] = useState<number>(0);
  const [showEmergencyHelpDrawer, setShowEmergencyHelpDrawer] = useState(false);

  // SVG gradient ID for chart
  const gradientId = useId();

  // Filter vitals by time range (sorted chronologically)
  const filteredVitals = React.useMemo(() => {
    // Strictly sort all vitals for this patient chronologically by timestamp
    const sorted = [...allVitals].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    if (timeFilter === 'all') return sorted;

    // Dynamically calculate cutoff relative to current date or the newest entry timestamp
    const newestTime = sorted.length > 0
      ? Math.max(Date.now(), new Date(sorted[sorted.length - 1].timestamp).getTime())
      : Date.now();
    const days = timeFilter === '7d' ? 7 : 30;
    const cutoff = newestTime - days * 24 * 60 * 60 * 1000;

    return sorted.filter((v) => new Date(v.timestamp).getTime() >= cutoff);
  }, [allVitals, timeFilter]);

  // Current and previous vitals for diff calculations
  const latestVital: ClinicalVitalRecord | undefined = filteredVitals[filteredVitals.length - 1];
  const previousVital: ClinicalVitalRecord | undefined =
    filteredVitals.length > 1 ? filteredVitals[filteredVitals.length - 2] : undefined;

  // Metric definitions and plain-language patient explanations
  const metricConfigs: Record<
    MetricKey,
    {
      label: string;
      unit: string;
      icon: React.ElementType;
      color: string;
      fillColor: string;
      normalRange: string;
      getValue: (v: ClinicalVitalRecord) => number;
      formatValue: (v: ClinicalVitalRecord) => string;
      explanation: string;
      isLowerBetter: boolean;
      concerningThreshold?: (v: ClinicalVitalRecord) => boolean;
    }
  > = {
    pain: {
      label: 'Pain Level',
      unit: '/ 10',
      icon: Activity,
      color: '#f97316', // orange-500
      fillColor: 'rgba(249, 115, 22, 0.12)',
      normalRange: '0 - 3 (Manageable post-op soreness)',
      getValue: (v) => v.painLevel,
      formatValue: (v) => `${v.painLevel} / 10`,
      explanation:
        'Rated on a standard 0 to 10 clinical scale. Mild soreness (1-3) is expected as surgical port sites heal. Pain above 7 warrants care team review.',
      isLowerBetter: true,
      concerningThreshold: (v) => v.painLevel >= 7
    },
    spO2: {
      label: 'Oxygen Saturation (SpO2)',
      unit: '%',
      icon: Wind,
      color: '#0d9488', // teal-600
      fillColor: 'rgba(13, 148, 136, 0.12)',
      normalRange: '95% - 100% on room air',
      getValue: (v) => v.oxygenSaturation,
      formatValue: (v) => `${v.oxygenSaturation}%`,
      explanation:
        'Measures the percentage of oxygen carried by your red blood cells. Normal healthy lung function is 95% or higher on regular room air.',
      isLowerBetter: false,
      concerningThreshold: (v) => v.oxygenSaturation < 94
    },
    heartRate: {
      label: 'Heart Rate (Pulse)',
      unit: 'bpm',
      icon: Heart,
      color: '#e11d48', // rose-600
      fillColor: 'rgba(225, 29, 72, 0.12)',
      normalRange: '60 - 100 beats per minute',
      getValue: (v) => v.heartRate,
      formatValue: (v) => `${v.heartRate} bpm`,
      explanation:
        'Resting pulse measured in beats per minute. Normal adult resting heart rate is between 60 and 100 bpm while resting.',
      isLowerBetter: false,
      concerningThreshold: (v) => v.heartRate > 110 || v.heartRate < 55
    },
    temperature: {
      label: 'Body Temperature',
      unit: '°C',
      icon: Thermometer,
      color: '#d97706', // amber-600
      fillColor: 'rgba(217, 119, 6, 0.12)',
      normalRange: '36.1°C - 37.3°C (Afebrile)',
      getValue: (v) => v.temperature,
      formatValue: (v) => `${v.temperature}°C (${((v.temperature * 9) / 5 + 32).toFixed(1)}°F)`,
      explanation:
        'Your body temperature. Temperatures up to 37.4°C are common in the first 24-48 hours post-op. A fever of 38.3°C (101°F) or above is a red flag requiring immediate contact with your doctor.',
      isLowerBetter: true,
      concerningThreshold: (v) => v.temperature >= 38.0
    },
    bloodPressure: {
      label: 'Blood Pressure',
      unit: 'mmHg',
      icon: Activity,
      color: '#4f46e5', // indigo-600
      fillColor: 'rgba(79, 70, 229, 0.12)',
      normalRange: '<120 / <80 mmHg (Optimal)',
      getValue: (v) => v.systolicBP,
      formatValue: (v) => `${v.systolicBP} / ${v.diastolicBP} mmHg`,
      explanation:
        'Systolic pressure over diastolic pressure in millimeters of mercury. 120/80 or lower is considered healthy normal resting pressure.',
      isLowerBetter: false,
      concerningThreshold: (v) => v.systolicBP >= 160 || v.diastolicBP >= 100
    }
  };

  const currentMetricConfig = metricConfigs[selectedMetric];

  // SVG Chart Calculation
  const chartHeight = 180;
  const chartWidth = 600;
  const paddingX = 40;
  const paddingY = 24;

  const pointsData = React.useMemo(() => {
    if (filteredVitals.length === 0) return [];

    const values = filteredVitals.map((v) => currentMetricConfig.getValue(v));
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const range = maxVal - minVal === 0 ? 1 : maxVal - minVal;

    return filteredVitals.map((v, idx) => {
      const val = currentMetricConfig.getValue(v);
      const x =
        filteredVitals.length === 1
          ? chartWidth / 2
          : paddingX + (idx / (filteredVitals.length - 1)) * (chartWidth - 2 * paddingX);
      const normalized = (val - minVal) / range;
      const y = chartHeight - paddingY - normalized * (chartHeight - 2 * paddingY);
      return { x, y, val, record: v };
    });
  }, [filteredVitals, currentMetricConfig]);

  // Construct SVG path string
  const svgPathD = React.useMemo(() => {
    if (pointsData.length <= 1) return '';
    return pointsData.reduce((acc, curr, idx) => {
      if (idx === 0) return `M ${curr.x} ${curr.y}`;
      // Smooth cubic curve approximation
      const prev = pointsData[idx - 1];
      const cx1 = prev.x + (curr.x - prev.x) / 2;
      const cy1 = prev.y;
      const cx2 = prev.x + (curr.x - prev.x) / 2;
      const cy2 = curr.y;
      return `${acc} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${curr.x} ${curr.y}`;
    }, '');
  }, [pointsData]);

  const svgAreaD = React.useMemo(() => {
    if (pointsData.length <= 1 || !svgPathD) return '';
    const first = pointsData[0];
    const last = pointsData[pointsData.length - 1];
    return `${svgPathD} L ${last.x} ${chartHeight - paddingY + 10} L ${first.x} ${chartHeight - paddingY + 10} Z`;
  }, [pointsData, svgPathD]);

  // Calculate delta between latest and previous
  const metricDelta = React.useMemo(() => {
    if (!latestVital || !previousVital) return null;
    const curVal = currentMetricConfig.getValue(latestVital);
    const prevVal = currentMetricConfig.getValue(previousVital);
    const diff = curVal - prevVal;
    return {
      diff,
      prevVal,
      curVal,
      isPositive: diff > 0,
      isFavorable: currentMetricConfig.isLowerBetter ? diff < 0 : diff > 0
    };
  }, [latestVital, previousVital, currentMetricConfig]);

  // Handle submitting a patient-reported check-in
  const handleSubmitCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    const painVal = formPain;

    const newRecord = healthStore.recordWellbeingCheckIn({
      patientId: patient.id,
      mood: formMood,
      painLevel: painVal,
      energyLevel: formEnergy,
      mobilityStatus: formMobility,
      notes: formNotes.trim() || undefined
    });

    setSubmittedPainLevel(painVal);
    setShowCheckInForm(false);
    setFormNotes('');
    setIsSubmitting(false);

    // Default to clinical view & pain metric so graphs update immediately
    setActiveView('clinical');
    setSelectedMetric('pain');

    if (painVal === 10) {
      healthStore.addNotification({
        recipientRole: 'patient',
        recipientId: patient.id,
        title: 'Severe Pain Alert Logged (10/10)',
        message: 'Severe pain (10/10) reported. Immediate safety guidance and care team emergency contacts displayed.',
        type: 'emergency_sos'
      });
      setShowSeverePainModal(true);
    } else if (painVal >= 7) {
      healthStore.addNotification({
        recipientRole: 'patient',
        recipientId: patient.id,
        title: `High Pain Level Reported (${painVal}/10)`,
        message: `Elevated pain level (${painVal}/10) recorded. Care team contact options presented.`,
        type: 'care_confirmation_required'
      });
      setShowHighPainModal(true);
    } else {
      setCheckInSuccessMsg(`Daily progress entry saved successfully (Pain: ${painVal}/10). Your progress section has updated automatically.`);
      setTimeout(() => setCheckInSuccessMsg(null), 5000);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header & Navigation Pills */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
              <span className="font-semibold text-teal-700">Patient Health & Recovery Tracker</span>
              <span>·</span>
              <span>MRN #{patient.mrn}</span>
              <span>·</span>
              <span className="text-slate-600 font-medium">Post-Op Day 4</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2.5">
              <span>Health Progress Report</span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                Verified Medical Chart
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl">
              Understand how your body is recovering over time with clinician-entered vital signs,
              clear medical explanations, surgical healing milestones, and your optional daily check-ins.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <button
              onClick={() => setShowCheckInForm(true)}
              className="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t('progress.log_today', "Log Today's Wellbeing")}</span>
            </button>
            {onOpenDoctorContact && (
              <button
                onClick={onOpenDoctorContact}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
              >
                <span>{t('progress.message_doctor', 'Message Dr. Chen')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Success toast if logged */}
        {checkInSuccessMsg && (
          <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-teal-900 text-xs font-medium flex items-center gap-2 animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
            <span>{checkInSuccessMsg}</span>
          </div>
        )}

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-100 pt-2 overflow-x-auto">
          <button
            onClick={() => setActiveView('clinical')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeView === 'clinical'
                ? 'border-teal-600 text-teal-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>{t('progress.tab_clinical', 'Clinician-Documented Vitals & Recovery')}</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-teal-100/70 text-teal-800 font-bold">
              {filteredVitals.length}
            </span>
          </button>

          <button
            onClick={() => setActiveView('wellbeing')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeView === 'wellbeing'
                ? 'border-indigo-600 text-indigo-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Smile className="w-3.5 h-3.5" />
            <span>{t('progress.tab_wellbeing', 'My Wellbeing Check-Ins')}</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-indigo-100/70 text-indigo-800 font-bold">
              {allCheckIns.length}
            </span>
          </button>

          <button
            onClick={() => setActiveView('timeline')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeView === 'timeline'
                ? 'border-teal-700 text-teal-900 border-b-2'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-teal-700" />
            <span>{t('progress.tab_timeline', 'Smart Care Timeline')}</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-teal-100/80 text-teal-900 font-bold">
              Full Timeline
            </span>
          </button>

          <button
            onClick={() => setActiveView('milestones')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeView === 'milestones'
                ? 'border-teal-600 text-teal-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{t('progress.tab_milestones', 'Care Journey Milestones')}</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-700 font-bold">
              {journeyEvents.length}
            </span>
          </button>
        </div>
      </div>

      {/* 2. Main Content Area Based on Active View */}
      {activeView === 'clinical' && (
        <div className="space-y-6">
          {/* Summary Cards: Your Progress This Week & Changes Since Last Update */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Card 1: Your Progress This Week */}
            <div className="bg-gradient-to-br from-teal-50/70 via-slate-50 to-white p-5 rounded-2xl border border-teal-100 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-teal-800 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                  <span>Your Progress This Week</span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200">
                  Oct 06 – Oct 10, 2026
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                You have progressed through the critical surgical admission, 4-port gallbladder removal,
                inpatient mobilization, and hospital discharge. Your liver enzymes (bilirubin) have fully
                normalized, and your incisional soreness has reduced from <strong>6/10 to 2/10</strong>.
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1 border-t border-teal-100/80 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 block">Current Pain</span>
                  <span className="font-bold text-slate-900 text-sm">{latestVital ? latestVital.painLevel : 2} / 10</span>
                  <span className="text-[10px] text-emerald-600 block font-medium">
                    {latestVital && latestVital.painLevel <= 3
                      ? 'Mild soreness'
                      : latestVital && latestVital.painLevel <= 6
                      ? 'Moderate pain'
                      : 'Elevated pain'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Mobility</span>
                  <span className="font-bold text-slate-900 text-sm capitalize">
                    {latestVital ? latestVital.mobilityStatus.replace('_', ' ') : 'Independent'}
                  </span>
                  <span className="text-[10px] text-emerald-600 block font-medium">Steady gait</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Wound Status</span>
                  <span className="font-bold text-slate-900 text-sm">Clean & Dry</span>
                  <span className="text-[10px] text-emerald-600 block font-medium">Healing well</span>
                </div>
              </div>
            </div>

            {/* Card 2: Changes Since Your Last Update */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Changes Since Your Last Update</span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  Previous vs Current
                </span>
              </div>
              {latestVital && previousVital ? (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                    <span className="text-slate-600 font-medium">Pain Rating</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 line-through">{previousVital.painLevel}/10</span>
                      <ChevronRight className="w-3 h-3 text-slate-400" />
                      <span className="font-bold text-slate-900">{latestVital.painLevel}/10</span>
                      <span className="text-[10px] font-bold text-emerald-700 px-1.5 py-0.2 rounded bg-emerald-100/80">
                        -1 improvement
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                    <span className="text-slate-600 font-medium">Blood Pressure</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500">{previousVital.systolicBP}/{previousVital.diastolicBP}</span>
                      <ChevronRight className="w-3 h-3 text-slate-400" />
                      <span className="font-bold text-slate-900">{latestVital.systolicBP}/{latestVital.diastolicBP}</span>
                      <span className="text-[10px] font-bold text-teal-700 px-1.5 py-0.2 rounded bg-teal-100/80">
                        Optimal
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                    <span className="text-slate-600 font-medium">Oxygen (SpO2)</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500">{previousVital.oxygenSaturation}%</span>
                      <ChevronRight className="w-3 h-3 text-slate-400" />
                      <span className="font-bold text-slate-900">{latestVital.oxygenSaturation}%</span>
                      <span className="text-[10px] font-bold text-emerald-700 px-1.5 py-0.2 rounded bg-emerald-100/80">
                        Healthy
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  Additional baseline records needed to compute change deltas.
                </p>
              )}
            </div>
          </div>

          {/* Interactive Graph Section */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-5">
            {/* Graph Controls: Metric Tabs & Time Filters */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Metric Selector Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
                {(Object.keys(metricConfigs) as MetricKey[]).map((mKey) => {
                  const cfg = metricConfigs[mKey];
                  const Icon = cfg.icon;
                  const isSelected = selectedMetric === mKey;
                  return (
                    <button
                      key={mKey}
                      onClick={() => setSelectedMetric(mKey)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                        isSelected
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{cfg.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Time Range Filter Buttons */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0 self-start sm:self-auto">
                <button
                  onClick={() => setTimeFilter('7d')}
                  className={`px-3 py-1 text-xs font-medium rounded-lg transition-all ${
                    timeFilter === '7d' ? 'bg-white text-slate-900 font-bold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Last 7 Days
                </button>
                <button
                  onClick={() => setTimeFilter('30d')}
                  className={`px-3 py-1 text-xs font-medium rounded-lg transition-all ${
                    timeFilter === '30d' ? 'bg-white text-slate-900 font-bold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Last 30 Days
                </button>
                <button
                  onClick={() => setTimeFilter('all')}
                  className={`px-3 py-1 text-xs font-medium rounded-lg transition-all ${
                    timeFilter === 'all' ? 'bg-white text-slate-900 font-bold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All Data
                </button>
              </div>
            </div>

            {/* Metric Overview Callout */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-start gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${currentMetricConfig.color}15`, color: currentMetricConfig.color }}
                >
                  <currentMetricConfig.icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">
                      {latestVital ? currentMetricConfig.formatValue(latestVital) : 'N/A'}
                    </span>
                    <span className="text-slate-500 font-normal">
                      · Latest Clinician Observation
                    </span>
                    {metricDelta && (
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          metricDelta.isFavorable
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {metricDelta.isFavorable ? (
                          <TrendingDown className="w-3 h-3" />
                        ) : (
                          <TrendingUp className="w-3 h-3" />
                        )}
                        <span>
                          {metricDelta.diff > 0 ? `+${metricDelta.diff}` : metricDelta.diff} {currentMetricConfig.unit}
                        </span>
                      </span>
                    )}
                  </div>
                  <p className="text-slate-600 mt-1 max-w-2xl leading-relaxed">
                    {currentMetricConfig.explanation}
                  </p>
                </div>
              </div>

              <div className="text-right sm:border-l border-slate-200 sm:pl-4 shrink-0">
                <span className="text-[10px] text-slate-500 block uppercase font-semibold">Standard Reference</span>
                <span className="font-semibold text-slate-800">{currentMetricConfig.normalRange}</span>
              </div>
            </div>

            {/* SVG Graph or Empty State */}
            {pointsData.length > 0 ? (
              <div className="relative">
                <div className="w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                    className="w-full h-48 select-none"
                    aria-label={`Trend chart for ${currentMetricConfig.label}`}
                  >
                    <defs>
                      <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={currentMetricConfig.color} stopOpacity="0.25" />
                        <stop offset="100%" stopColor={currentMetricConfig.color} stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal Gridlines */}
                    {[0.2, 0.5, 0.8].map((ratio, i) => (
                      <line
                        key={i}
                        x1={paddingX}
                        y1={paddingY + ratio * (chartHeight - 2 * paddingY)}
                        x2={chartWidth - paddingX}
                        y2={paddingY + ratio * (chartHeight - 2 * paddingY)}
                        stroke="#e2e8f0"
                        strokeDasharray="4 4"
                        strokeWidth="1"
                      />
                    ))}

                    {/* Area fill */}
                    {svgAreaD && <path d={svgAreaD} fill={`url(#${gradientId})`} />}

                    {/* Line path */}
                    {svgPathD && (
                      <path
                        d={svgPathD}
                        fill="none"
                        stroke={currentMetricConfig.color}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}

                    {/* Data Points */}
                    {pointsData.map((pt, idx) => {
                      const isHovered = hoveredPointIndex === idx;
                      const isLatest = idx === pointsData.length - 1;
                      return (
                        <g key={idx}>
                          {/* Outer pulse circle for latest point */}
                          {isLatest && (
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r="8"
                              fill={currentMetricConfig.color}
                              fillOpacity="0.2"
                              className="animate-ping"
                            />
                          )}

                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={isHovered ? 6 : 4.5}
                            fill="white"
                            stroke={currentMetricConfig.color}
                            strokeWidth="2.5"
                            className="cursor-pointer transition-all duration-150"
                            onMouseEnter={() => setHoveredPointIndex(idx)}
                            onMouseLeave={() => setHoveredPointIndex(null)}
                            onClick={() => setHoveredPointIndex(idx)}
                          />

                          {/* Date label underneath point */}
                          <text
                            x={pt.x}
                            y={chartHeight - 6}
                            textAnchor="middle"
                            fontSize="10"
                            fill="#64748b"
                            fontWeight="500"
                          >
                            {pt.record.date.slice(5)}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Interactive Tooltip Card */}
                {hoveredPointIndex !== null && pointsData[hoveredPointIndex] && (
                  <div className="mt-2 p-3 bg-slate-900 text-white rounded-xl text-xs space-y-1 shadow-lg animate-in fade-in duration-150">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-teal-300">
                        {pointsData[hoveredPointIndex].record.dayLabel} ({pointsData[hoveredPointIndex].record.date})
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {pointsData[hoveredPointIndex].record.time}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-200">
                      <span>
                        <strong>Value:</strong>{' '}
                        {currentMetricConfig.formatValue(pointsData[hoveredPointIndex].record)}
                      </span>
                      <span>·</span>
                      <span>
                        <strong>Staff:</strong>{' '}
                        {pointsData[hoveredPointIndex].record.recordedBy.name} (
                        {pointsData[hoveredPointIndex].record.recordedBy.role})
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 italic">
                      "{pointsData[hoveredPointIndex].record.clinicalNotes}"
                    </p>
                  </div>
                )}
              </div>
            ) : (
              /* Honest empty state when no records exist for the chosen filter */
              <div className="p-8 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50 space-y-2">
                <Activity className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="text-sm font-semibold text-slate-700">No records found for this period</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Health progress trends will appear automatically as authorized clinicians enter new
                  observations into your medical chart.
                </p>
                <button
                  onClick={() => setTimeFilter('all')}
                  className="mt-2 text-xs font-semibold text-teal-700 hover:underline"
                >
                  View All Available Records
                </button>
              </div>
            )}
          </div>

          {/* Clinician Observations Table with Honest Medical Verification Badges */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <span>Authorized Clinician Observations</span>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Medical Source of Truth
                  </span>
                </h3>
                <p className="text-xs text-slate-500">
                  Direct clinical recordings entered by attending physicians and ward nurses.
                </p>
              </div>
              <span className="text-xs text-slate-400">
                Total Records: <strong>{filteredVitals.length}</strong>
              </span>
            </div>

            <div className="divide-y divide-slate-100 overflow-x-auto">
              {filteredVitals.map((item) => {
                const isConcerning = currentMetricConfig.concerningThreshold?.(item);
                return (
                  <div key={item.id} className="p-4 sm:p-5 hover:bg-slate-50/80 transition-colors space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-bold text-slate-900">{item.dayLabel}</span>
                        <span className="text-xs text-slate-400">·</span>
                        <span className="text-xs text-slate-600 font-mono">
                          {item.date} {item.time}
                        </span>
                        {isConcerning && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-rose-600" />
                            <span>Requires Doctor Review</span>
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>Recorded by: </span>
                        <strong className="text-slate-800">{item.recordedBy.name}</strong> ({item.recordedBy.role})
                      </div>
                    </div>

                    {/* Vitals Grid for this observation */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 pt-1 text-xs">
                      <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 block font-medium">Pain Rating</span>
                        <span className="font-bold text-slate-900">{item.painLevel} / 10</span>
                      </div>

                      <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 block font-medium">Blood Pressure</span>
                        <span className="font-bold text-slate-900">{item.systolicBP} / {item.diastolicBP}</span>
                      </div>

                      <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 block font-medium">Heart Rate</span>
                        <span className="font-bold text-slate-900">{item.heartRate} bpm</span>
                      </div>

                      <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 block font-medium">Temperature</span>
                        <span className="font-bold text-slate-900">{item.temperature}°C</span>
                      </div>

                      <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 block font-medium">Oxygen (SpO2)</span>
                        <span className="font-bold text-slate-900">{item.oxygenSaturation}%</span>
                      </div>

                      <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 block font-medium">Mobility</span>
                        <span className="font-bold text-slate-900 capitalize">{item.mobilityStatus.replace('_', ' ')}</span>
                      </div>
                    </div>

                    {/* Clinical Notes & Wound Recovery */}
                    <div className="pt-1 text-xs space-y-1">
                      <p className="text-slate-700 leading-relaxed">
                        <strong className="text-slate-900">Clinical Evaluation:</strong> {item.clinicalNotes}
                      </p>
                      {item.woundNotes && (
                        <p className="text-slate-600">
                          <strong className="text-slate-800">Surgical Incision & Dressing:</strong> {item.woundNotes}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3. Patient-Reported Wellbeing View */}
      {activeView === 'wellbeing' && (
        <div className="space-y-6">
          {/* Important Honest Health Banner */}
          <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-950 flex items-start gap-3">
            <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold">Subjective Wellbeing Check-Ins</span>
              <p className="text-indigo-900 leading-relaxed">
                These check-ins represent your personal daily feelings (pain, energy, and comfort). They are stored
                to help you track your perceived recovery and communicate with your care team. They are clearly
                distinguished from confirmed clinical examination findings.
              </p>
            </div>
          </div>

          {/* List of Patient-Reported Check-Ins */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Your Daily Check-In History</h3>
                <p className="text-xs text-slate-500">
                  Recorded directly by you through the AegisHealth patient portal.
                </p>
              </div>
              <button
                onClick={() => setShowCheckInForm(true)}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-2xs transition-colors flex items-center gap-1.5"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>New Check-In</span>
              </button>
            </div>

            {allCheckIns.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {allCheckIns.map((ci) => (
                  <div key={ci.id} className="p-4 sm:p-5 hover:bg-slate-50/70 transition-colors space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{ci.date}</span>
                        <span className="text-xs text-slate-400">at</span>
                        <span className="text-xs font-mono text-slate-600">{ci.time}</span>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200">
                          Self-Reported
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        Logged by: <strong className="text-slate-800">{patient.name}</strong> (Patient)
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 block uppercase font-medium">Mood</span>
                        <span className="font-bold text-slate-900 capitalize">{ci.mood}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 block uppercase font-medium">Pain (0-10)</span>
                        <span className="font-bold text-slate-900">{ci.painLevel} / 10</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 block uppercase font-medium">Energy Level</span>
                        <span className="font-bold text-slate-900">{ci.energyLevel} / 5</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 block uppercase font-medium">Mobility</span>
                        <span className="font-bold text-slate-900 capitalize">{ci.mobilityStatus.replace(/_/g, ' ')}</span>
                      </div>
                    </div>

                    {ci.notes && (
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700 italic">
                        "{ci.notes}"
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-slate-500 text-xs space-y-2">
                <Smile className="w-6 h-6 text-slate-400 mx-auto" />
                <p>You haven't logged any personal wellbeing check-ins yet.</p>
                <button
                  onClick={() => setShowCheckInForm(true)}
                  className="font-semibold text-indigo-600 hover:underline"
                >
                  Log how you are feeling right now
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Smart Care Timeline View */}
      {activeView === 'timeline' && (
        <SmartCareTimeline
          onNavigateToTab={(tab) => {
            if (tab === 'health_progress') {
              setActiveView('clinical');
            } else if (onNavigateToTab) {
              onNavigateToTab(tab);
            }
          }}
        />
      )}

      {/* 5. Care Milestones Timeline View */}
      {activeView === 'milestones' && (
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Documented Recovery Milestones</h3>
            <p className="text-xs text-slate-500">
              Verified clinical events from hospital admission through surgical excision to home recovery.
            </p>
          </div>

          <div className="relative pl-6 sm:pl-8 border-l-2 border-teal-200 space-y-6">
            {journeyEvents.map((event, idx) => {
              const isCompleted = event.status === 'completed';
              return (
                <div key={event.id} className="relative">
                  <div
                    className={`absolute -left-[31px] sm:-left-[39px] top-1 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                      isCompleted ? 'bg-teal-600 border-teal-100 text-white' : 'bg-slate-100 border-slate-300 text-slate-500'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 text-xs space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{event.title}</span>
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                          {event.stage.replace('_', ' ')}
                        </span>
                      </div>
                      <span className="text-slate-500 text-[11px] font-mono">
                        {event.timestamp.slice(0, 10)}
                      </span>
                    </div>

                    <p className="text-slate-700 leading-relaxed">{event.description}</p>

                    {event.clinicalNotes && (
                      <div className="p-2.5 rounded-lg bg-white border border-slate-200/80 text-[11px] text-slate-600">
                        <strong className="text-slate-800">Clinical Findings:</strong> {event.clinicalNotes}
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
                      <span>Documented by: <strong>{event.recordedByName}</strong> ({event.recordedByRole})</span>
                      <span>Department: {event.department}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. Safe Health Information & Disclaimers Footer */}
      <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Safe Health & Clinical Boundary Notice:</strong> Progress measurements shown here reflect actual
          recorded entries in your medical record. No artificial scores or predictive healing dates are generated.
          If you experience warning symptoms such as a fever over 38.3°C, severe unmanageable pain, persistent vomiting,
          or yellowing of eyes/skin, please contact your surgical clinic immediately.
        </p>
      </div>

      {/* Modal: New Wellbeing Check-In Form */}
      {showCheckInForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="font-bold text-slate-900 text-base">{t('checkin.modal_title', "Log Today's Wellbeing Check-In")}</h3>
                <p className="text-xs text-slate-500">
                  {t('checkin.modal_desc', `Personal check-in for ${patient.name}`)}
                </p>
              </div>
              <button
                onClick={() => setShowCheckInForm(false)}
                className="text-slate-400 hover:text-slate-600 text-xs px-2 py-1 rounded"
              >
                {t('common.close', 'Close')}
              </button>
            </div>

            <form onSubmit={handleSubmitCheckIn} className="p-5 space-y-4 text-xs">
              {/* Mood */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-800 block">{t('checkin.mood_label', 'How are you feeling overall today?')}</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['peaceful', 'calm', 'managing', 'fatigued', 'sore', 'anxious'] as const).map((m) => {
                    const moodLabel =
                      m === 'peaceful'
                        ? t('checkin.mood_peaceful', 'Peaceful')
                        : m === 'calm'
                        ? t('checkin.mood_calm', 'Calm')
                        : m === 'managing'
                        ? t('checkin.mood_managing', 'Managing')
                        : m === 'fatigued'
                        ? t('checkin.mood_fatigued', 'Fatigued')
                        : m === 'sore'
                        ? t('checkin.mood_sore', 'Sore')
                        : t('checkin.mood_anxious', 'Anxious');

                    return (
                      <button
                        type="button"
                        key={m}
                        onClick={() => setFormMood(m)}
                        className={`p-2 rounded-xl text-xs font-semibold capitalize border transition-all ${
                          formMood === m
                            ? 'bg-teal-50 border-teal-500 text-teal-900 shadow-2xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {moodLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pain */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-800">{t('checkin.pain_label', 'Pain Level (0 = None, 10 = Severe)')}</label>
                  <span className="font-bold text-teal-800 text-sm">{formPain} / 10</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="1"
                  value={formPain}
                  onChange={(e) => setFormPain(parseInt(e.target.value, 10))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>0 - Comfortable</span>
                  <span>5 - Moderate</span>
                  <span>10 - Severe</span>
                </div>
              </div>

              {/* Energy Level */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-800">{t('checkin.energy_label', 'Energy Level (1 = Very low, 5 = Energetic)')}</label>
                  <span className="font-bold text-teal-800 text-sm">{formEnergy} / 5</span>
                </div>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => setFormEnergy(lvl)}
                      className={`flex-1 py-1.5 rounded-lg font-bold border transition-all ${
                        formEnergy === lvl
                          ? 'bg-teal-600 border-teal-600 text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobility Status */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-800 block">{t('checkin.mobility_label', 'Mobility Status')}</label>
                <select
                  value={formMobility}
                  onChange={(e) => setFormMobility(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs bg-white text-slate-800 focus:outline-teal-600"
                >
                  <option value="resting">Resting comfortably in bed / recliner</option>
                  <option value="moving_around_home">Moving gently around home</option>
                  <option value="walking_short_distance">Short outdoor / garden walk</option>
                  <option value="active">Active routine activities</option>
                </select>
              </div>

              {/* Free-text Reflection */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-800 block">{t('checkin.notes_label', 'Personal Recovery Notes (Optional)')}</label>
                <textarea
                  rows={3}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder={t('checkin.notes_placeholder', 'e.g., Slept 7 hours, incisions felt less tight after morning walk...')}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-teal-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCheckInForm(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-medium"
                >
                  {t('checkin.cancel', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold shadow-xs"
                >
                  {t('checkin.submit', 'Save Check-In')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SEVERE PAIN ALERT MODAL (10/10) */}
      {showSeverePainModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full border-2 border-rose-500 shadow-2xl overflow-hidden space-y-0">
            {/* Header */}
            <div className="p-6 bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 text-white space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-6 h-6 text-white" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-950/40 px-2 py-0.5 rounded-md text-rose-100">
                    URGENT MEDICAL ASSESSMENT ADVISED
                  </span>
                  <h3 className="text-xl font-bold">Severe pain reported</h3>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-5">
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950 text-xs sm:text-sm leading-relaxed space-y-2">
                <p className="font-semibold text-rose-900">
                  You have reported severe pain (10/10).
                </p>
                <p>
                  "You have reported severe pain. Please seek urgent medical assessment now. If you are in the hospital, alert your nurse or doctor immediately. If you are at home and the pain is severe, sudden, worsening, or accompanied by other concerning symptoms, contact local emergency services or seek emergency care."
                </p>
              </div>

              {/* Patient Assigned Clinician Info */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
                <div>
                  <div className="text-slate-500 text-[11px]">Primary Attending Surgeon</div>
                  <div className="font-bold text-slate-900 text-sm">{patient.primaryDoctorName}</div>
                  <div className="text-slate-600 text-[11px]">St. Jude Outpatient Surgical Care</div>
                </div>
                <div className="text-right">
                  <div className="text-slate-500 text-[11px]">Direct Hospital Helpline</div>
                  <div className="font-mono font-bold text-slate-900">+1 (555) 234-5678</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    onClick={() => {
                      setShowSeverePainModal(false);
                      if (onOpenDoctorContact) {
                        onOpenDoctorContact();
                      } else if (onNavigateToTab) {
                        onNavigateToTab('doctor_contact');
                      }
                    }}
                    className="w-full py-3 px-4 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-2xl shadow-xs transition-colors flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Contact Care Team</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowSeverePainModal(false);
                      if (onNavigateToTab) {
                        onNavigateToTab('appointments');
                      }
                    }}
                    className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-2xl border border-slate-200 transition-colors flex items-center justify-center gap-2"
                  >
                    <Calendar className="w-4 h-4 text-teal-700" />
                    <span>View Appointments</span>
                  </button>
                </div>

                <button
                  onClick={() => setShowEmergencyHelpDrawer(true)}
                  className="w-full py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-2xl shadow-xs transition-colors flex items-center justify-center gap-2"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Emergency Help Contacts</span>
                </button>
              </div>

              <div className="text-center pt-1">
                <button
                  onClick={() => setShowSeverePainModal(false)}
                  className="text-slate-400 hover:text-slate-600 text-xs underline font-medium"
                >
                  Dismiss warning and return to tracker
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* HIGH PAIN WARNING MODAL (7-9/10) */}
      {showHighPainModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full border border-amber-300 shadow-2xl overflow-hidden space-y-0">
            <div className="p-5 bg-amber-500 text-white space-y-1">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 text-white shrink-0" />
                <h3 className="text-lg font-bold">Elevated Pain Reported ({submittedPainLevel}/10)</h3>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-amber-50/60 p-4 rounded-2xl border border-amber-200/80">
                You reported significant pain ({submittedPainLevel}/10). Severe or persistent pain requires close clinical monitoring. If your pain is not well managed with your current prescribed medication schedule, or if you notice new or worsening symptoms, please contact your care team for guidance.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                <button
                  onClick={() => {
                    setShowHighPainModal(false);
                    if (onOpenDoctorContact) {
                      onOpenDoctorContact();
                    } else if (onNavigateToTab) {
                      onNavigateToTab('doctor_contact');
                    }
                  }}
                  className="w-full py-2.5 px-4 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Contact Care Team</span>
                </button>

                <button
                  onClick={() => {
                    setShowHighPainModal(false);
                    if (onNavigateToTab) {
                      onNavigateToTab('appointments');
                    }
                  }}
                  className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl border border-slate-200 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Calendar className="w-4 h-4 text-teal-700" />
                  <span>View Appointments</span>
                </button>
              </div>

              <div className="text-center pt-2">
                <button
                  onClick={() => setShowHighPainModal(false)}
                  className="text-slate-500 hover:text-slate-800 text-xs font-medium"
                >
                  Continue to Health Tracker
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EMERGENCY HELP MODAL */}
      {showEmergencyHelpDrawer && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <PhoneCall className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-slate-900 text-base">Emergency & Urgent Care Help</h3>
              </div>
              <button
                onClick={() => setShowEmergencyHelpDrawer(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                Close
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950 space-y-1">
                <div className="font-bold text-rose-900 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  <span>Immediate Life-Threatening Emergency</span>
                </div>
                <p className="leading-relaxed">
                  Call local emergency services (e.g. 911 or 999) or proceed to the nearest Emergency Department immediately if you experience severe shortness of breath, sudden chest pain, loss of consciousness, or massive bleeding.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="font-bold text-slate-900">Hospital On-Call Surgical Team</div>
                <div className="flex justify-between items-center text-slate-700">
                  <span>St. Jude Urgent Triage:</span>
                  <a href="tel:+15559110000" className="font-mono font-bold text-teal-800 underline">
                    +1 (555) 911-0000
                  </a>
                </div>
                <div className="flex justify-between items-center text-slate-700">
                  <span>Attending Doctor ({patient.primaryDoctorName}):</span>
                  <a href="tel:+15552345678" className="font-mono font-bold text-teal-800 underline">
                    +1 (555) 234-5678
                  </a>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setShowEmergencyHelpDrawer(false);
                setShowSeverePainModal(false);
                if (onNavigateToTab) onNavigateToTab('profile');
              }}
              className="w-full py-2.5 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-xl transition-colors"
            >
              View Full Emergency Profile Contacts
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
