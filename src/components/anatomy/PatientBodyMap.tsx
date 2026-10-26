import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Activity,
  Layers,
  Search,
  Heart,
  Bone,
  Dna,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  ChevronRight,
  Filter,
  X,
  FileText,
  Printer,
  Calendar,
  Building2,
  Stethoscope,
  Info,
  Zap,
  Droplet,
  Focus,
  Eye,
  RotateCcw
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import {
  AnatomicalStructure,
  PatientAnatomyAnnotation,
  AnatomicalSystem,
  ClinicalStatus
} from '../../types/anatomy';
import {
  ANATOMICAL_STRUCTURES,
  getPatientAnatomyAnnotations,
  getClinicalStatusColor,
  getStructureById,
  resolveCanonicalStructureId,
  ORGAN_MODELS
} from '../../services/anatomyService';
import { getPatientPostOpRecovery } from '../../data/postOpRecoveryData';
import { Anatomy3DCanvas } from './Anatomy3DCanvas';
import { AnatomyDetailDrawer } from './AnatomyDetailDrawer';
import { PostOpBloodLossPanel } from './PostOpBloodLossPanel';
import { MedicalReport, PrescriptionMedication } from '../../types';
import { MedicationDetailModal } from '../patient/MedicationDetailModal';
import { StockUpdateModal } from '../patient/StockUpdateModal';
import { PrescriptionModal } from '../patient/PrescriptionModal';

interface PatientBodyMapProps {
  onNavigateToTab?: (tab: any) => void;
}

export const PatientBodyMap: React.FC<PatientBodyMapProps> = ({ onNavigateToTab }) => {
  // 1. Identify currently authenticated patient and load their authorized records
  const patient = healthStore.getSelectedPatient();
  const reports = healthStore.getReports(patient.id);
  const medications = healthStore.getMedications(patient.id);

  // 2. Active filters & search
  const [activeSystem, setActiveSystem] = useState<AnatomicalSystem>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedStructureId, setSelectedStructureId] = useState<string | null>('gallbladder');
  const [selectedOrganId, setSelectedOrganId] = useState<string>('liver');
  const [quickFilter, setQuickFilter] = useState<'all' | 'has_records' | 'treatment' | 'normal'>('all');

  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Modals for reports and medications
  const [activeReportModal, setActiveReportModal] = useState<MedicalReport | null>(null);
  const [selectedMedForDetail, setSelectedMedForDetail] = useState<PrescriptionMedication | null>(null);
  const [showStockModal, setShowStockModal] = useState(false);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);

  // 3. Derive patient anatomy annotations strictly for this authenticated patient
  const annotations = useMemo(() => {
    return getPatientAnatomyAnnotations(patient, reports, medications);
  }, [patient, reports, medications]);

  // Documented surgical blood-loss and recovery records for this patient
  const postOpRecovery = useMemo(() => {
    return getPatientPostOpRecovery(patient.id);
  }, [patient.id]);

  // Selected structure object with canonical resolution
  const selectedStructure = useMemo(() => {
    if (!selectedStructureId) return null;
    return getStructureById(selectedStructureId) || ANATOMICAL_STRUCTURES.find((s) => s.id === selectedStructureId) || null;
  }, [selectedStructureId]);

  const selectedAnnotation = useMemo(() => {
    if (!selectedStructureId) return null;
    const canonId = resolveCanonicalStructureId(selectedStructureId);
    return annotations.get(canonId) || annotations.get(selectedStructureId) || null;
  }, [selectedStructureId, annotations]);

  // Close search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Counts for quick chips
  const counts = useMemo(() => {
    let hasRecordsCount = 0;
    let treatmentCount = 0;
    let normalCount = 0;

    ANATOMICAL_STRUCTURES.forEach((struct) => {
      const ann = annotations.get(struct.id);
      if (ann && ann.status !== 'no_records') {
        hasRecordsCount++;
        if (ann.status === 'under_treatment' || ann.status === 'active_concern') {
          treatmentCount++;
        } else if (ann.status === 'normal_finding') {
          normalCount++;
        }
      }
    });

    return { hasRecordsCount, treatmentCount, normalCount };
  }, [annotations]);

  // Handle structure selection with smart system switching
  const handleSelectStructure = (structId: string) => {
    setSelectedStructureId(structId);
    const struct = getStructureById(structId) || ANATOMICAL_STRUCTURES.find((s) => s.id === structId);

    if (struct) {
      // Automatically ensure system layer is visible if structure belongs to organ or another system
      if (struct.system === 'organ') {
        if (activeSystem !== 'organ' && activeSystem !== 'all') {
          setActiveSystem('all');
        }
        if (['liver', 'gallbladder', 'biliary', 'portal', 'cystic'].includes(struct.id)) {
          setSelectedOrganId('liver');
        } else if (ORGAN_MODELS.some((m) => m.id === struct.id)) {
          setSelectedOrganId(struct.id);
        }
      } else if (struct.system === 'cardiovascular') {
        if (activeSystem !== 'cardiovascular' && activeSystem !== 'all') {
          setActiveSystem('all');
        }
      } else if (struct.system === 'skeletal') {
        if (activeSystem !== 'skeletal' && activeSystem !== 'all') {
          setActiveSystem('all');
        }
      } else if (struct.system === 'muscular') {
        if (activeSystem !== 'muscular' && activeSystem !== 'all') {
          setActiveSystem('all');
        }
      } else if (struct.system === 'nervous') {
        if (activeSystem !== 'nervous' && activeSystem !== 'all') {
          setActiveSystem('all');
        }
      }
    }

    setSearchQuery('');
    setIsSearchFocused(false);
  };

  // Comprehensive Search Matching across ALL anatomical systems & internal organs
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];

    const qRaw = searchQuery.toLowerCase().trim();
    const qClean = qRaw.replace(/[\s\-_]+/g, '');

    return ANATOMICAL_STRUCTURES.filter((struct) => {
      const nameClean = struct.name.toLowerCase().replace(/[\s\-_]+/g, '');
      const latinClean = struct.latinName.toLowerCase().replace(/[\s\-_]+/g, '');
      const regionClean = struct.region.toLowerCase().replace(/[\s\-_]+/g, '');
      const systemClean = struct.system.toLowerCase().replace(/[\s\-_]+/g, '');
      const descClean = struct.description.toLowerCase().replace(/[\s\-_]+/g, '');

      // Direct string matches
      if (
        nameClean.includes(qClean) ||
        latinClean.includes(qClean) ||
        regionClean.includes(qClean) ||
        systemClean.includes(qClean) ||
        descClean.includes(qClean)
      ) {
        return true;
      }

      // Anatomical Aliases & Search Variations
      if (qClean.includes('gall') || qClean.includes('bladder') || qClean.includes('cholecyst')) {
        if (['gallbladder', 'biliary', 'cystic', 'gallbladder_biliary'].includes(struct.id)) return true;
      }
      if (qClean.includes('liver') || qClean.includes('hepatic')) {
        if (['liver', 'portal', 'biliary', 'hepatic-artery'].includes(struct.id)) return true;
      }
      if (qClean.includes('heart') || qClean.includes('cardiac') || qClean.includes('aorta')) {
        if (['heart', 'left-ventricle', 'right-ventricle', 'ascending-aorta', 'cardiac-aorta'].includes(struct.id)) return true;
      }
      if (qClean.includes('lung') || qClean.includes('pulmonary') || qClean.includes('breath')) {
        if (struct.id === 'lungs') return true;
      }
      if (qClean.includes('kidney') || qClean.includes('renal')) {
        if (['kidneys', 'right-kidney', 'left-kidney'].includes(struct.id)) return true;
      }
      if (qClean.includes('stomach') || qClean.includes('gastric')) {
        if (struct.id === 'stomach') return true;
      }
      if (qClean.includes('pancreas') || qClean.includes('pancreatic')) {
        if (['pancreas', 'pancreatic-duct'].includes(struct.id)) return true;
      }
      if (qClean.includes('intestine') || qClean.includes('colon') || qClean.includes('bowel') || qClean.includes('gut')) {
        if (['intestines', 'ascending-colon', 'transverse-colon'].includes(struct.id)) return true;
      }
      if (qClean.includes('brain') || qClean.includes('head') || qClean.includes('cerebr')) {
        if (struct.id === 'brain') return true;
      }
      if (qClean.includes('spleen') || qClean.includes('splenic')) {
        if (struct.id === 'spleen') return true;
      }
      if (qClean.includes('bone') || qClean.includes('skelet')) {
        if (struct.system === 'skeletal') return true;
      }
      if (qClean.includes('muscle')) {
        if (struct.system === 'muscular') return true;
      }
      if (qClean.includes('nerve') || qClean.includes('neuro') || qClean.includes('spine')) {
        if (struct.system === 'nervous' || struct.id === 'spinal-cord') return true;
      }
      if (qClean.includes('artery') || qClean.includes('arterial')) {
        if (struct.system === 'cardiovascular' || struct.id.includes('artery') || struct.id.includes('aorta')) return true;
      }
      if (qClean.includes('vein') || qClean.includes('venous')) {
        if (struct.system === 'cardiovascular' || struct.id.includes('vein')) return true;
      }

      return false;
    });
  }, [searchQuery]);

  // Filtered structures list for quick selector carousel
  const filteredStructures = useMemo(() => {
    return ANATOMICAL_STRUCTURES.filter((struct) => {
      const ann = annotations.get(struct.id);
      const status = ann?.status || 'no_records';

      // System filter (only active if no search query entered)
      if (!searchQuery.trim() && activeSystem !== 'all' && struct.system !== activeSystem) return false;

      // Quick filter
      if (quickFilter === 'has_records' && status === 'no_records') return false;
      if (quickFilter === 'treatment' && status !== 'under_treatment' && status !== 'active_concern') return false;
      if (quickFilter === 'normal' && status !== 'normal_finding') return false;

      return true;
    });
  }, [activeSystem, quickFilter, searchQuery, annotations]);

  // Handle open report modal
  const handleOpenReportById = (reportId: string) => {
    const matched = reports.find((r) => r.id === reportId || r.sourceDocRef.includes(reportId));
    if (matched) {
      setActiveReportModal(matched);
    } else {
      const fallback = reports[0];
      if (fallback) setActiveReportModal(fallback);
    }
  };

  // Handle open medication modal
  const handleOpenMedicationById = (medId: string) => {
    const matched = medications.find((m) => m.id === medId || m.name.toLowerCase().includes(medId.toLowerCase()));
    if (matched) {
      setSelectedMedForDetail(matched);
    }
  };

  // Dedicated "Focus Treatment Sites" action
  const handleFocusTreatment = () => {
    setQuickFilter('treatment');
    setActiveSystem('all');
    setSelectedOrganId('liver');
    setSelectedStructureId('gallbladder');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* 1. Header with Patient Identity & Context */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
              <span className="font-semibold text-teal-700">Patient Dashboard</span>
              <span>·</span>
              <span>MRN: <strong className="font-mono text-slate-800">{patient.mrn}</strong></span>
              <span>·</span>
              <span>Encounter #{patient.currentEncounterId?.replace('enc_', '') || '10492'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-2.5">
              <span>{patient.name} — My Body Map</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                Interactive 3D Anatomy
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
              Explore an interactive 3D model of your body linked directly to your verified hospital records,
              surgical procedures, pathology findings, prescribed medications, and post-operative recovery trajectory.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleFocusTreatment}
              className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <Focus className="w-3.5 h-3.5 text-amber-600" />
              <span>Under Treatment Sites</span>
            </button>

            {onNavigateToTab && (
              <button
                onClick={() => onNavigateToTab('health_progress')}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <span>Health Progress</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Clinical Patient Context Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
            <strong>Diagnosis:</strong> {patient.diagnosis}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
            <strong>Attending Surgeon:</strong> {patient.primaryDoctorName}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 font-medium">
            Active Records: <strong>{counts.hasRecordsCount} Anatomical Sites</strong>
          </span>
        </div>
      </div>

      {/* 2. Interactive Controls Bar: Systems, Search, Quick Filters & Clinical Legend */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Anatomical System Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            <button
              onClick={() => {
                setActiveSystem('all');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeSystem === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Systems (Multi-Layer)</span>
            </button>

            <button
              onClick={() => {
                setActiveSystem('organ');
                if (!selectedStructure || selectedStructure.system !== 'organ') {
                  handleSelectStructure('gallbladder');
                }
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeSystem === 'organ'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Internal Organs</span>
            </button>

            <button
              onClick={() => {
                setActiveSystem('cardiovascular');
                if (!selectedStructure || selectedStructure.system !== 'cardiovascular') {
                  handleSelectStructure('ascending-aorta');
                }
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeSystem === 'cardiovascular'
                  ? 'bg-rose-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Cardiovascular & Circulation</span>
            </button>

            <button
              onClick={() => {
                setActiveSystem('skeletal');
                if (!selectedStructure || selectedStructure.system !== 'skeletal') {
                  handleSelectStructure('frontal-bone');
                }
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeSystem === 'skeletal'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              <Bone className="w-3.5 h-3.5" />
              <span>Skeletal System</span>
            </button>

            <button
              onClick={() => {
                setActiveSystem('muscular');
                if (!selectedStructure || selectedStructure.system !== 'muscular') {
                  handleSelectStructure('rectus-abdominis');
                }
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeSystem === 'muscular'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Muscular System</span>
            </button>

            <button
              onClick={() => {
                setActiveSystem('nervous');
                if (!selectedStructure || selectedStructure.system !== 'nervous') {
                  handleSelectStructure('spinal-cord');
                }
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeSystem === 'nervous'
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Nervous System</span>
            </button>
          </div>

          {/* Interactive Search Bar with Live Suggestions Dropdown */}
          <div ref={searchContainerRef} className="relative min-w-[280px] sm:w-80">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search Gallbladder, Liver, Heart, Lungs, Bones..."
                value={searchQuery}
                onFocus={() => setIsSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchFocused(true);
                }}
                className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-teal-600 focus:bg-white transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setIsSearchFocused(false);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Live Search Suggestions Dropdown */}
            {isSearchFocused && searchQuery.trim() && (
              <div className="absolute top-full left-0 right-0 mt-1 z-50 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-80 overflow-y-auto divide-y divide-slate-100 animate-in fade-in zoom-in-95 duration-150">
                <div className="p-2 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Anatomical Matches ({searchResults.length})</span>
                  <span>Click to focus in 3D</span>
                </div>
                {searchResults.length > 0 ? (
                  searchResults.map((struct) => {
                    const ann = annotations.get(struct.id);
                    const status: ClinicalStatus = ann ? ann.status : 'no_records';
                    const statusColor = getClinicalStatusColor(status);

                    return (
                      <button
                        key={struct.id}
                        onClick={() => handleSelectStructure(struct.id)}
                        className="w-full p-3 text-left hover:bg-slate-50 transition-colors flex items-center justify-between gap-2 cursor-pointer group"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs"
                              style={{ backgroundColor: statusColor }}
                            />
                            <span className="font-bold text-xs text-slate-900 group-hover:text-teal-700 truncate">
                              {struct.name}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 italic truncate pl-4">
                            {struct.latinName} · <span className="capitalize">{struct.system} System</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <span
                            className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white capitalize"
                            style={{ backgroundColor: statusColor }}
                          >
                            {status.replace('_', ' ')}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-600" />
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="p-4 text-center text-xs text-slate-500 space-y-1">
                    <p className="font-semibold text-slate-700">No anatomical structures found</p>
                    <p className="text-[11px] text-slate-400">Try searching for Gallbladder, Liver, Heart, Lungs, Kidneys, Stomach, Bones, or Muscles.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Quick Filter Chips & Clinical Status Legend Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
          {/* Quick Filter Chips */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Filter:
            </span>
            <button
              onClick={() => setQuickFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                quickFilter === 'all'
                  ? 'bg-slate-800 text-white font-bold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Parts ({ANATOMICAL_STRUCTURES.length})
            </button>
            <button
              onClick={() => {
                setQuickFilter('has_records');
                if (!selectedStructureId || selectedAnnotation?.status === 'no_records') {
                  handleSelectStructure('gallbladder');
                }
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                quickFilter === 'has_records'
                  ? 'bg-teal-700 text-white font-bold'
                  : 'bg-teal-50 text-teal-800 hover:bg-teal-100'
              }`}
            >
              <span>Parts With Records ({counts.hasRecordsCount})</span>
            </button>
            <button
              onClick={handleFocusTreatment}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                quickFilter === 'treatment'
                  ? 'bg-amber-600 text-white font-bold'
                  : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              <span>Under Treatment ({counts.treatmentCount})</span>
            </button>
            <button
              onClick={() => setQuickFilter('normal')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                quickFilter === 'normal'
                  ? 'bg-emerald-700 text-white font-bold'
                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              <span>Documented Normal ({counts.normalCount})</span>
            </button>
          </div>

          {/* Clinical Status Legend */}
          <div className="flex items-center gap-3 flex-wrap text-[11px] font-medium text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200/80">
            <span className="text-slate-400 uppercase font-semibold text-[10px]">Legend:</span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-2xs" />
              <span>Active Concern</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-2xs" />
              <span>Under Treatment / Healing</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-2xs" />
              <span>Documented Normal</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400 shadow-2xs" />
              <span>No Medical Records</span>
            </span>
          </div>
        </div>
      </div>

      {/* 3. Main Split Workspace: 3D Model + Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 3D Anatomy Model Canvas (Takes 7 or 8 columns on large screens) */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-3">
          <Anatomy3DCanvas
            annotations={annotations}
            selectedStructureId={selectedStructureId}
            onSelectStructure={(struct) => handleSelectStructure(struct.id)}
            activeSystem={activeSystem}
            searchFilter={searchQuery}
            selectedOrganId={selectedOrganId}
            onSelectOrgan={(organId) => setSelectedOrganId(organId)}
          />

          {/* Search / Structure Quick Selector Pills Carousel */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200/90 shadow-2xs space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold uppercase text-[10px] tracking-wider">
                Selectable Anatomical Structures ({filteredStructures.length}):
              </span>
              <div className="flex items-center gap-2">
                {selectedStructureId && (
                  <button
                    onClick={() => setSelectedStructureId(null)}
                    className="text-[11px] font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                    <span>Clear Selection</span>
                  </button>
                )}
                <span className="text-[11px] hidden sm:inline">Click any structure to focus in 3D</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
              {filteredStructures.map((struct) => {
                const ann = annotations.get(struct.id);
                const status: ClinicalStatus = ann ? ann.status : 'no_records';
                const isSelected = selectedStructureId === struct.id;
                const statusColor = getClinicalStatusColor(status);

                return (
                  <button
                    key={struct.id}
                    onClick={() => handleSelectStructure(struct.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap border shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: statusColor }}
                    />
                    <span>{struct.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Side Detail Drawer (Takes 5 or 4 columns on large screens) */}
        <div className="lg:col-span-5 xl:col-span-4 min-h-[580px] sm:min-h-[640px]">
          {selectedStructure ? (
            <AnatomyDetailDrawer
              structure={selectedStructure}
              annotation={selectedAnnotation}
              patientName={patient.name}
              onClose={() => setSelectedStructureId(null)}
              onOpenReport={handleOpenReportById}
              onOpenMedication={handleOpenMedicationById}
            />
          ) : (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xl text-center space-y-4 h-full flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
                <Dna className="w-6 h-6 animate-pulse" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-slate-900 text-base">Select an Anatomical Structure</h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                  Hover and click any organ, bone, or muscle on the 3D body model to view clinical findings,
                  prescriptions, surgical notes, and laboratory reports.
                </p>
              </div>
              <div className="pt-2 flex flex-wrap gap-2 justify-center text-xs">
                <button
                  onClick={() => handleSelectStructure('gallbladder')}
                  className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 font-semibold cursor-pointer hover:bg-amber-100"
                >
                  🟡 Gallbladder (Surgery Site)
                </button>
                <button
                  onClick={() => handleSelectStructure('liver')}
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-200 font-semibold cursor-pointer hover:bg-emerald-100"
                >
                  🟢 Liver (Normalized LFTs)
                </button>
                <button
                  onClick={() => handleSelectStructure('rectus-abdominis')}
                  className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 font-semibold cursor-pointer hover:bg-amber-100"
                >
                  🟡 Abdominal Trocar Ports
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. Documented Post-Operative Blood Loss & Recovery Trajectory */}
      <div id="post-op-recovery-section">
        <PostOpBloodLossPanel
          recoveryRecord={postOpRecovery}
          onFocusOperativeSite={(structId) => {
            handleSelectStructure(structId);
          }}
          onOpenReport={handleOpenReportById}
        />
      </div>

      {/* 5. Full Medical Diagnostic Report Modal */}
      {activeReportModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-start justify-between bg-slate-50">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800 uppercase">
                    Official Diagnostic Report
                  </span>
                  <span className="text-xs font-mono font-semibold text-slate-600">
                    {activeReportModal.sourceDocRef}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-lg leading-tight">
                  {activeReportModal.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {activeReportModal.hospital} · {activeReportModal.department}
                </p>
              </div>
              <button
                onClick={() => setActiveReportModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 text-xs text-slate-700 max-h-[75vh] overflow-y-auto">
              {/* Document Meta Row */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-600">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Date of Exam</span>
                  <span className="font-semibold text-slate-800">{activeReportModal.date.split('T')[0]}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Status</span>
                  <span className="font-semibold text-emerald-700 capitalize">{activeReportModal.status} Verified</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Modality / Specimen</span>
                  <span className="font-semibold text-slate-800">{activeReportModal.specimenOrModality}</span>
                </div>
              </div>

              {/* Clinical Findings */}
              <div className="space-y-1.5">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] text-teal-800">
                  Detailed Clinical Findings
                </h4>
                <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200 text-slate-800 leading-relaxed whitespace-pre-line">
                  {activeReportModal.findings}
                </div>
              </div>

              {/* Impression / Conclusion */}
              <div className="space-y-1.5">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] text-indigo-800">
                  Diagnostic Impression & Conclusion
                </h4>
                <div className="p-3.5 bg-indigo-50/40 rounded-xl border border-indigo-100 text-slate-900 font-medium leading-relaxed whitespace-pre-line">
                  {activeReportModal.impression}
                </div>
              </div>

              {/* Lab Values Table if available */}
              {activeReportModal.normalRangeDetails && activeReportModal.normalRangeDetails.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                    Laboratory Measurements & Reference Ranges
                  </h4>
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 text-slate-600 border-b border-slate-200 text-[10px] uppercase">
                        <tr>
                          <th className="py-2 px-3">Analyte / Test</th>
                          <th className="py-2 px-3">Result</th>
                          <th className="py-2 px-3">Ref. Range</th>
                          <th className="py-2 px-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        {activeReportModal.normalRangeDetails.map((t, idx) => (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="py-2 px-3 font-sans font-medium text-slate-800">{t.test}</td>
                            <td className="py-2 px-3 font-bold text-slate-900">
                              {t.result} {t.unit}
                            </td>
                            <td className="py-2 px-3 text-slate-500">{t.refRange}</td>
                            <td className="py-2 px-3">
                              <span className="px-2 py-0.5 rounded text-[10px] font-sans font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 uppercase">
                                {t.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Sign-off */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <span>Sign-off: <strong className="text-slate-800">{activeReportModal.signoffDoctor}</strong></span>
                <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Digitally Signed in EMR</span>
                </span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => setActiveReportModal(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs cursor-pointer"
              >
                Close Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Medication Detail Modal */}
      {selectedMedForDetail && (
        <MedicationDetailModal
          medication={selectedMedForDetail}
          isOpen={true}
          onClose={() => setSelectedMedForDetail(null)}
          onOpenStockModal={() => {
            setSelectedMedForDetail(null);
            setShowStockModal(true);
          }}
          onOpenPrescriptionModal={() => {
            setSelectedMedForDetail(null);
            setShowPrescriptionModal(true);
          }}
        />
      )}

      {/* Stock Modal fallback */}
      {showStockModal && (
        <StockUpdateModal
          medication={medications[0]}
          isOpen={true}
          onClose={() => setShowStockModal(false)}
        />
      )}

      {/* Prescription Modal fallback */}
      {showPrescriptionModal && (
        <PrescriptionModal
          allMedications={medications}
          patient={patient}
          isOpen={true}
          onClose={() => setShowPrescriptionModal(false)}
        />
      )}
    </div>
  );
};
