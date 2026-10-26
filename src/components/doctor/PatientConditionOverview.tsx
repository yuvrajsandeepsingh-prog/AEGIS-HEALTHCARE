import React from 'react';
import {
  Stethoscope,
  Info,
  Activity,
  ClipboardList,
  ShieldAlert,
  Clock,
  ArrowRight,
  AlertTriangle,
  FileText
} from 'lucide-react';
import { Patient, PrescriptionMedication, MedicalReport, CareTask } from '../../types';

export interface PatientConditionOverviewData {
  primaryDiagnosis: string;
  isMissingDiagnosis: boolean;
  inSimpleWords: string;
  symptomsAndFindings: string;
  otherConditions: string;
  importantConsiderations: string;
  currentCareStatus: string;
  nextAction: string;
}

export function getPatientConditionOverview(
  patient: Patient,
  medications: PrescriptionMedication[],
  reports: MedicalReport[],
  careTasks: CareTask[]
): PatientConditionOverviewData {
  const rawDiagnosis = patient.diagnosis?.trim() || '';
  const isMissing = !rawDiagnosis || rawDiagnosis.toLowerCase().includes('not recorded');

  if (patient.id === 'pat_david_vance') {
    return {
      primaryDiagnosis: 'Post-Laparoscopic Cholecystectomy (Day 4 Recovery) · Resolving Biliary Colic',
      isMissingDiagnosis: false,
      inSimpleWords: 'Healing normally 4 days after surgical removal of the gallbladder for gallstones that caused severe abdominal pain.',
      symptomsAndFindings: 'Surgical site incisions healing cleanly; mild right upper quadrant soreness (pain 2/10); normal bowel sounds; afebrile; liver transaminases and bilirubin normalized (Total Bilirubin down from 2.8 to 1.1 mg/dL).',
      otherConditions: 'Benign Chronic Cholecystitis (histologically confirmed; negative for neoplasia).',
      importantConsiderations: `Allergies: ${patient.allergies.join(', ')}. Strict avoidance of beta-lactams; monitor physical stock of pain medication.`,
      currentCareStatus: 'Discharged to Home Care (Post-Discharge Day 4) · Outpatient surgical follow-up Oct 16.',
      nextAction: 'Outpatient Day 10 wound check and suture inspection on Oct 16 with Dr. Chen; verify refill for Co-Codamol.'
    };
  }

  if (patient.id === 'pat_elena_garza') {
    return {
      primaryDiagnosis: 'Acute Diverticulitis with Localized Peritonitis · IV Antibiotic Protocol',
      isMissingDiagnosis: false,
      inSimpleWords: 'Inflammation and bacterial infection in small pouches of the colon wall with localized irritation of the abdominal lining, currently treated with intravenous antibiotics.',
      symptomsAndFindings: 'Left lower quadrant abdominal pain and localized guarding; CT scan demonstrates 5.5 mm sigmoid wall thickening and 1.8 cm localized phlegmon with fat stranding; WBC elevated at 13.8 x10³/µL; CRP 42.5 mg/L.',
      otherConditions: 'Sigmoid Colonic Diverticulosis (Hinchey Stage Ia); Essential Hypertension.',
      importantConsiderations: `Allergies: ${patient.allergies.join(', ')}. Strict alcohol avoidance with Metronidazole; monitor peripheral IV patency.`,
      currentCareStatus: 'Inpatient Admitted (Ward 4B - Bed 402) · Day 2 IV Antibiotic Protocol.',
      nextAction: 'Clinical assessment of 48-hour response to IV Ceftriaxone & Metronidazole; repeat CBC with differential on Oct 11.'
    };
  }

  if (patient.id === 'pat_robert_chen') {
    return {
      primaryDiagnosis: 'Type 2 Diabetes Mellitus with Post-op Diabetic Foot Debridement',
      isMissingDiagnosis: false,
      inSimpleWords: 'Long-standing diabetes with high blood sugar requiring surgical cleaning and removal of unhealthy tissue from a foot wound to promote healing and stop infection.',
      symptomsAndFindings: 'Left plantar 1st metatarsal operative wound bed granulating cleanly; tissue culture confirmed MSSA sensitive to Augmentin; HbA1c 8.6%; fasting glucose 168 mg/dL; peripheral pedal pulses palpable.',
      otherConditions: 'Diabetic Peripheral Neuropathy; Essential Hypertension.',
      importantConsiderations: `Allergies: ${patient.allergies.join(', ')}. Hold Metformin prior to radiocontrast; monitor blood glucose for nocturnal hypoglycemia with basal insulin.`,
      currentCareStatus: 'Inpatient Admitted (Ward 4B - Bed 408) · Inpatient Post-Surgical Recovery.',
      nextAction: 'Daily sterile surgical dressing change; blood glucose telemetry monitoring; physical therapy evaluation for non-weight-bearing boot.'
    };
  }

  if (patient.id === 'pat_rachel_maddox') {
    return {
      primaryDiagnosis: 'Acute Biliary Colic with Choledocholithiasis Scheduled for Elective Cholecystectomy',
      isMissingDiagnosis: false,
      inSimpleWords: 'Gallstones blocking the main bile duct causing severe episodic upper belly pain and digestive spasms; admitted for symptom stabilization before gallstone removal and gallbladder surgery.',
      symptomsAndFindings: 'Severe episodic right upper quadrant and epigastric pain radiating to the right shoulder; ultrasound confirms 6.2 mm stone in distal common bile duct with 7.8 mm duct dilatation; Total Bilirubin elevated at 2.2 mg/dL; Alkaline Phosphatase 195 U/L.',
      otherConditions: 'Cholelithiasis; Symptomatic Choledocholithiasis (non-cholangitic).',
      importantConsiderations: `Allergies: ${patient.allergies.join(', ')}. NPO status maintained pending GI gastroenterology procedure.`,
      currentCareStatus: 'Inpatient Admitted (Ward 4B - Bed 406) · Pre-Operative Surgical Workup.',
      nextAction: 'Gastroenterology consult for ERCP endoscopic stone extraction, followed by scheduling elective laparoscopic cholecystectomy.'
    };
  }

  if (patient.id === 'pat_zoe_kravitz') {
    return {
      primaryDiagnosis: 'Laparoscopic Inguinal Hernia Repair · Routine Post-Op Day 10 Virtual Follow-up',
      isMissingDiagnosis: false,
      inSimpleWords: 'Routine 10-day recovery evaluation following laparoscopic surgery to repair a groin hernia using surgical mesh reinforcement.',
      symptomsAndFindings: 'Bilateral groin trocar sites clean, dry, and fully closed with Dermabond; 0/10 pain with normal ambulation; negative cough impulse / no hernia recurrence; normal gastrointestinal function.',
      otherConditions: 'Right Inguinal Hernia (surgically resolved; mesh intact).',
      importantConsiderations: `Allergies: ${patient.allergies.join(', ')}. Complete recovery noted; no heavy lifting >25 lbs for 2 more weeks.`,
      currentCareStatus: 'Discharged / Outpatient Follow-up (Routine Virtual Day 10 Completed).',
      nextAction: 'Routine recovery milestone completed. No active pending orders or interventions needed. Full activity clearance granted.'
    };
  }

  // Fallback for any other patient record
  if (isMissing) {
    return {
      primaryDiagnosis: 'Diagnosis not recorded',
      isMissingDiagnosis: true,
      inSimpleWords: 'Diagnosis has not yet been documented in this patient\'s electronic health record. Requires attending physician clinical intake.',
      symptomsAndFindings: 'No clinical symptoms or physical exam findings recorded for this encounter.',
      otherConditions: 'None documented',
      importantConsiderations: patient.allergies && patient.allergies.length > 0 ? `Allergies: ${patient.allergies.join(', ')}` : 'No allergy matrix recorded.',
      currentCareStatus: patient.admissionStatus === 'post_discharge' ? 'Discharged / Home Care' : 'Admitted Inpatient',
      nextAction: 'Perform comprehensive clinical intake and record formal primary diagnosis.'
    };
  }

  return {
    primaryDiagnosis: rawDiagnosis,
    isMissingDiagnosis: false,
    inSimpleWords: `Documented clinical condition: ${rawDiagnosis}.`,
    symptomsAndFindings: reports.length > 0 ? reports[0].findings : 'Clinical examination and diagnostic workup recorded.',
    otherConditions: 'None documented',
    importantConsiderations: patient.allergies && patient.allergies.length > 0 ? `Allergies: ${patient.allergies.join(', ')}` : 'NKDA (No known drug allergies).',
    currentCareStatus: patient.admissionStatus === 'post_discharge' ? 'Discharged / Outpatient' : `Inpatient (${patient.roomNumber || 'Ward'})`,
    nextAction: careTasks.length > 0 ? careTasks[0].title : 'Routine clinical monitoring.'
  };
}

interface PatientConditionOverviewProps {
  patient: Patient;
  medications: PrescriptionMedication[];
  reports: MedicalReport[];
  careTasks: CareTask[];
  onNavigateToTab?: (tab: 'overview' | 'tasks' | 'meds' | 'reports' | 'history') => void;
}

export const PatientConditionOverview: React.FC<PatientConditionOverviewProps> = ({
  patient,
  medications,
  reports,
  careTasks,
  onNavigateToTab
}) => {
  const overview = getPatientConditionOverview(patient, medications, reports, careTasks);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden transition-all">
      {/* Header Bar */}
      <div className="px-5 py-3.5 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center shrink-0 text-indigo-300">
            <Stethoscope className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                Patient Condition Overview
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                MRN: {patient.mrn}
              </span>
            </div>
            <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
              {patient.name} · {patient.age}y {patient.gender}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap text-xs">
          <span className="px-2.5 py-1 rounded-lg bg-white/10 text-slate-200 font-semibold border border-white/10 flex items-center gap-1.5">
            <Clock className="w-3 h-3 text-indigo-300" />
            <span>{overview.currentCareStatus}</span>
          </span>
          {onNavigateToTab && (
            <button
              onClick={() => onNavigateToTab('reports')}
              className="px-2.5 py-1 rounded-lg bg-indigo-600/60 hover:bg-indigo-600 text-white text-xs font-semibold transition-colors flex items-center gap-1 border border-indigo-400/30"
            >
              <FileText className="w-3 h-3" />
              <span>{reports.length} Reports</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: 7 Core Clinical Elements */}
      <div className="p-5 space-y-4 text-xs">
        {/* Row 1: Primary Diagnosis & Plain Words */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          {/* Primary Diagnosis */}
          <div className="lg:col-span-7 p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-100/90 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[10px] uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
                <Stethoscope className="w-3.5 h-3.5 text-indigo-600" />
                <span>Primary Diagnosis (Clinical Record)</span>
              </span>
              {overview.isMissingDiagnosis ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-amber-600" />
                  <span>Needs Review</span>
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-100 text-indigo-800 border border-indigo-200">
                  Documented
                </span>
              )}
            </div>
            <p className={`text-sm font-bold ${overview.isMissingDiagnosis ? 'text-amber-900 italic' : 'text-slate-900'} leading-snug`}>
              {overview.primaryDiagnosis}
            </p>
          </div>

          {/* In Simple Words */}
          <div className="lg:col-span-5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <span className="font-bold text-[10px] uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-teal-600" />
              <span>In Simple Words</span>
            </span>
            <p className="text-slate-700 leading-relaxed text-[11px]">
              {overview.inSimpleWords}
            </p>
          </div>
        </div>

        {/* Row 2: Symptoms & Findings | Other Conditions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Symptoms and Findings */}
          <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1.5 shadow-2xs">
            <span className="font-bold text-[10px] uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-600" />
              <span>Symptoms & Documented Findings</span>
            </span>
            <p className="text-slate-800 leading-relaxed text-[11px]">
              {overview.symptomsAndFindings}
            </p>
          </div>

          {/* Other Conditions */}
          <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1.5 shadow-2xs">
            <span className="font-bold text-[10px] uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <ClipboardList className="w-3.5 h-3.5 text-blue-600" />
              <span>Other Documented Conditions</span>
            </span>
            <p className="text-slate-800 leading-relaxed text-[11px]">
              {overview.otherConditions}
            </p>
          </div>
        </div>

        {/* Row 3: Important Considerations | Next Action */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Important Considerations */}
          <div className="p-3.5 rounded-xl bg-rose-50/50 border border-rose-200/80 space-y-1.5">
            <span className="font-bold text-[10px] uppercase tracking-wider text-rose-900 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
              <span>Important Considerations & Safety Matrix</span>
            </span>
            <p className="text-slate-900 leading-relaxed text-[11px] font-medium">
              {overview.importantConsiderations}
            </p>
          </div>

          {/* Next Action */}
          <div className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-200/80 space-y-1.5">
            <span className="font-bold text-[10px] uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
              <ArrowRight className="w-3.5 h-3.5 text-amber-600" />
              <span>Next Action / Pending Plan</span>
            </span>
            <p className="text-slate-900 leading-relaxed text-[11px] font-semibold">
              {overview.nextAction}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
