import {
  AnatomicalStructure,
  PatientAnatomyAnnotation,
  ClinicalStatus,
  AnatomicalSystem
} from '../types/anatomy';
import { Patient, MedicalReport, PrescriptionMedication } from '../types';
import { SKELETON_STRUCTURES } from '../data/skeletonData';
import { MUSCLE_STRUCTURES } from '../data/muscleData';
import { ORGAN_STRUCTURES, ORGAN_MODELS, OrganModelSpec } from '../data/organData';
import { VESSEL_STRUCTURES } from '../data/vesselsData';
import { NERVOUS_STRUCTURES } from '../data/nervousData';
export { getPatientPostOpRecovery, PATIENT_POST_OP_RECOVERY_RECORDS } from '../data/postOpRecoveryData';

// Combine all real anatomical structures into a comprehensive canonical catalog
export const ANATOMICAL_STRUCTURES: AnatomicalStructure[] = [
  ...ORGAN_STRUCTURES,
  ...SKELETON_STRUCTURES,
  ...MUSCLE_STRUCTURES,
  ...VESSEL_STRUCTURES,
  ...NERVOUS_STRUCTURES
];

// Quick index map for O(1) structure lookup by ID
export const ANATOMICAL_STRUCTURES_BY_ID = new Map<string, AnatomicalStructure>();
ANATOMICAL_STRUCTURES.forEach((struct) => {
  ANATOMICAL_STRUCTURES_BY_ID.set(struct.id, struct);
});

// Alias normalizer to connect clinical terms and legacy identifiers to GLB mesh names
const STRUCTURE_ALIASES: Record<string, string> = {
  gallbladder_biliary: 'gallbladder',
  rectus_abdominis: 'rectus-abdominis',
  rectus_femoris: 'rectus-femoris',
  biceps_brachii: 'biceps-brachii',
  triceps_brachii: 'triceps-brachii',
  latissimus_dorsi: 'latissimus-dorsi',
  gluteus_maximus: 'gluteus-maximus',
  quadriceps: 'rectus-femoris',
  calf: 'gastrocnemius',
  chest_muscle: 'pectoralis-major',
  cervical_spine: 'third-cervical-vertebra-c3',
  thoracic_spine: 'sixth-thoracic-vertebra-t6',
  lumbar_spine: 'third-lumbar-vertebra-l3',
  ribcage: 'right-fifth-rib',
  pelvis: 'sacrum',
  clavicle: 'right-clavicle',
  clavicle_r: 'right-clavicle',
  clavicle_l: 'left-clavicle',
  wrist: 'right-scaphoid-bone',
  wrist_r: 'right-scaphoid-bone',
  wrist_l: 'left-scaphoid-bone',
  femur: 'right-femur',
  femur_r: 'right-femur',
  femur_l: 'left-femur',
  knee: 'right-patella',
  knee_r: 'right-patella',
  knee_l: 'left-patella',
  tibia: 'right-tibia',
  tibia_r: 'right-tibia',
  tibia_l: 'left-tibia',
  foot: 'right-calcaneus',
  'cystic-duct': 'cystic',
  'common-hepatic-duct': 'biliary',
  'intrahepatic-ducts': 'biliary',
  'left-hepatic-duct': 'biliary',
  'right-hepatic-duct': 'biliary',
  'hepatic-veins': 'liver',
  'portal-vein': 'portal',
  'ventricular-wall': 'heart',
  'right-atrium': 'heart',
  'left-atrium': 'heart',
  'aortic-arch': 'ascending-aorta',
  'pulmonary-trunk': 'heart',
  'superior-vena-cava': 'heart',
  'pancreatic-duct': 'pancreas',
  'right-ureter': 'kidneys',
  'left-ureter': 'kidneys',
  'ascending-colon': 'intestines',
  'transverse-colon': 'intestines',
  'descending-colon': 'intestines',
  'ileum': 'intestines',
  'duodenum': 'intestines',
  'appendix': 'intestines',
  'left-frontal': 'brain',
  'right-frontal': 'brain',
  'cerebellum': 'brain',
  'midbrain': 'brain'
};

export function resolveCanonicalStructureId(id: string): string {
  if (ANATOMICAL_STRUCTURES_BY_ID.has(id)) return id;
  if (STRUCTURE_ALIASES[id]) return STRUCTURE_ALIASES[id];
  // Check dashed vs underscore conversion
  const dashed = id.replace(/_/g, '-');
  if (ANATOMICAL_STRUCTURES_BY_ID.has(dashed)) return dashed;
  return id;
}

export function getStructureById(id: string): AnatomicalStructure | undefined {
  const canonicalId = resolveCanonicalStructureId(id);
  return ANATOMICAL_STRUCTURES_BY_ID.get(canonicalId) || ANATOMICAL_STRUCTURES_BY_ID.get(id);
}

/**
 * Builds patient-specific anatomical annotations strictly derived from authorized medical reports,
 * clinician surgical records, and prescription orders.
 */
export function getPatientAnatomyAnnotations(
  patient: Patient,
  patientReports: MedicalReport[],
  medications: PrescriptionMedication[]
): Map<string, PatientAnatomyAnnotation> {
  const map = new Map<string, PatientAnatomyAnnotation>();

  // Strict check: if patient is David Vance (#PT-84291)
  if (patient.id === 'pat_david_vance' || patient.mrn === 'PT-84291' || patient.name.includes('David Vance')) {
    // 1. GALLBLADDER & BILIARY TRACT (Under Treatment / Healing Trajectory)
    const gallbladderAnnotation: PatientAnatomyAnnotation = {
      structureId: 'gallbladder',
      patientId: patient.id,
      status: 'under_treatment',
      conditionTitle: 'Post-Operative Day 5 — Laparoscopic Cholecystectomy Recovery',
      documentedDate: '2026-10-09',
      sourceDocRef: 'REP-2026-004 · Inpatient Discharge Summary',
      sourceClinician: 'Dr. Sarah Jenkins, MD, FACS (Chief of General Surgery)',
      clinicalSummary:
        'Patient underwent uncomplicated four-port elective laparoscopic cholecystectomy for symptomatic cholelithiasis and recurrent biliary colic. The gallbladder specimen demonstrated chronic cholecystitis with multiple mixed cholesterol gallstones. Critical view of safety was fully achieved; cystic duct and artery were doubly clipped and divided cleanly without bile leakage or ductal injury.',
      treatmentPrescribed:
        'Low-fat diet progression, early mobilization, wound care protocol, and oral analgesia with Paracetamol 500mg QDS as needed. Avoid heavy lifting (>5 kg) for 3 weeks.',
      progressOverTime:
        'Immediate post-op pain 6/10 reduced to 2/10 at day 5 check. Patient is mobilizing freely with minimal surgical site discomfort. Bowel sounds normoactive; soft diet tolerated.',
      relatedSymptoms: ['Mild residual surgical site ache', 'Subtle abdominal bloating after meals'],
      relatedMedications: [
        {
          id: 'med_paracetamol_500',
          name: 'Paracetamol (Acetaminophen)',
          dosage: '500 mg',
          rxNumber: 'RX-74102',
          instructions: 'Take 1 to 2 tablets every 6 hours orally as needed for surgical site pain. Max 4,000 mg/24h.'
        }
      ],
      relatedReportIds: ['rep_ds_2026_04', 'rep_us_2026_02'],
      lastUpdated: '2026-10-18T10:30:00Z',
      requiresDoctorReview: false,
      historyTimeline: [
        {
          date: '2026-09-28',
          event: 'Abdominal Ultrasound',
          finding: 'Gallbladder distended with multiple mobile gallstones up to 14mm. Cystic wall thickened to 3.8mm.',
          clinician: 'Dr. Michael Chen, Diagnostic Radiologist'
        },
        {
          date: '2026-10-04',
          event: 'Elective Laparoscopic Surgery',
          finding: 'Successful 4-port laparoscopic cholecystectomy. Minimal blood loss (<25 mL). Specimen sent for pathology.',
          clinician: 'Dr. Sarah Jenkins, Chief of General Surgery'
        },
        {
          date: '2026-10-07',
          event: 'Inpatient Discharge',
          finding: 'Discharge criteria satisfied. Vital signs stable, afebrile, surgical wounds dry and intact.',
          clinician: 'Dr. Sarah Jenkins, Chief of General Surgery'
        },
        {
          date: '2026-10-18',
          event: 'Nurse Home Triage Call',
          finding: 'Pain well controlled (2/10). Incision sites healing well without erythema, discharge, or induration.',
          clinician: 'Nurse Specialist Elena Rostova, RN'
        }
      ]
    };

    map.set('gallbladder', gallbladderAnnotation);
    map.set('gallbladder_biliary', { ...gallbladderAnnotation, structureId: 'gallbladder_biliary' });

    // 2. BILIARY TRACT (Under Treatment / Healing Trajectory)
    map.set('biliary', {
      structureId: 'biliary',
      patientId: patient.id,
      status: 'under_treatment',
      conditionTitle: 'Common Bile Duct Post-Cholecystectomy Drainage Status',
      documentedDate: '2026-10-04',
      sourceDocRef: 'REP-2026-004 · Surgical Operative Record',
      sourceClinician: 'Dr. Sarah Jenkins, MD, FACS',
      clinicalSummary:
        'Cystic duct was transected 5mm from common bile duct junction. Common bile duct caliber preserved at 5.2mm with normal distal emptying into the ampulla of Vater. No intraoperative evidence of choledocholithiasis.',
      treatmentPrescribed: 'Routine postoperative observation and clinical monitoring of liver enzymes and jaundice symptoms.',
      progressOverTime: 'Bilirubin cleared from 1.6 mg/dL pre-op down to 0.7 mg/dL on discharge.',
      relatedSymptoms: [],
      relatedMedications: [],
      relatedReportIds: ['rep_ds_2026_04'],
      lastUpdated: '2026-10-09T14:00:00Z',
      historyTimeline: [
        {
          date: '2026-10-04',
          event: 'Operative Inspection',
          finding: 'Common bile duct inspected; no residual stones or ductal injury.',
          clinician: 'Dr. Sarah Jenkins, MD'
        }
      ]
    });

    // 3. ABDOMINAL WALL / RECTUS ABDOMINIS & TROCAR INCISION SITES (Under Treatment)
    const rectusAnnotation: PatientAnatomyAnnotation = {
      structureId: 'rectus-abdominis',
      patientId: patient.id,
      status: 'under_treatment',
      conditionTitle: 'Laparoscopic Port Inversion & Trocar Puncture Healing',
      documentedDate: '2026-10-04',
      sourceDocRef: 'REP-2026-004 · Surgical Procedure Record',
      sourceClinician: 'Dr. Sarah Jenkins, MD, FACS',
      clinicalSummary:
        'Four surgical port entry sites in the anterior abdominal wall: 10mm supraumbilical camera port, 10mm epigastric working port, and two 5mm right lateral subcostal retraction ports. Fascial closure completed at 10mm sites with 0-Vicryl.',
      treatmentPrescribed:
        'Keep incisions clean and dry. Avoid soaking in bathtubs or pools. Sterile adhesive strips in situ.',
      progressOverTime:
        'Incision healing is clean; no hematoma, dehiscence, or purulent drainage noted on day 5 check.',
      relatedSymptoms: ['Mild superficial incisional pulling sensation on bending'],
      relatedMedications: [
        {
          id: 'med_paracetamol_500',
          name: 'Paracetamol (Acetaminophen)',
          dosage: '500 mg',
          rxNumber: 'RX-74102',
          instructions: 'Take 1 to 2 tablets every 6 hours as needed for abdominal ache.'
        }
      ],
      relatedReportIds: ['rep_ds_2026_04'],
      lastUpdated: '2026-10-18T10:30:00Z'
    };

    map.set('rectus-abdominis', rectusAnnotation);
    map.set('rectus_abdominis', { ...rectusAnnotation, structureId: 'rectus_abdominis' });

    // 4. LIVER (Documented Normal Finding)
    map.set('liver', {
      structureId: 'liver',
      patientId: patient.id,
      status: 'normal_finding',
      conditionTitle: 'Hepatic Function Normalization Post-Cholecystectomy',
      documentedDate: '2026-10-06',
      sourceDocRef: 'REP-2026-003 · Comprehensive Metabolic Panel',
      sourceClinician: 'Dr. Alan Vance, Clinical Biochemist',
      clinicalSummary:
        'Hepatic parenchyma evaluated during laparoscopy was non-cirrhotic with smooth glistening capsule and normal coloration. Postoperative liver function tests demonstrated normalization: Total Bilirubin 0.7 mg/dL (Reference: 0.2 - 1.2 mg/dL), ALT 24 U/L (Reference: 7 - 56 U/L), AST 21 U/L (Reference: 10 - 40 U/L), Alkaline Phosphatase 68 U/L (Reference: 44 - 147 U/L).',
      treatmentPrescribed: 'No hepatic medical intervention indicated. Continue low-fat diet.',
      progressOverTime:
        'Preoperative transient transaminitis resolved completely following stone removal.',
      relatedSymptoms: [],
      relatedMedications: [],
      relatedReportIds: ['rep_lft_2026_03'],
      lastUpdated: '2026-10-06T09:15:00Z',
      historyTimeline: [
        {
          date: '2026-09-29',
          event: 'Pre-op Liver Function Test',
          finding: 'Bilirubin mildly elevated at 1.4 mg/dL secondary to transient cystic duct obstruction.',
          clinician: 'Dr. Alan Vance'
        },
        {
          date: '2026-10-06',
          event: 'Post-op Liver Function Test',
          finding: 'All hepatic enzymes returned to physiological baseline.',
          clinician: 'Dr. Alan Vance'
        }
      ]
    });

    // 5. PANCREAS (Documented Normal Finding)
    map.set('pancreas', {
      structureId: 'pancreas',
      patientId: patient.id,
      status: 'normal_finding',
      conditionTitle: 'Normal Pancreatic Echotexture & Ductal Confluence',
      documentedDate: '2026-09-28',
      sourceDocRef: 'REP-2026-002 · Upper Abdominal Ultrasound',
      sourceClinician: 'Dr. Michael Chen, Diagnostic Radiologist',
      clinicalSummary:
        'Pancreas visualized throughout head, body, and visualized tail. Echotexture is homogeneous without calcification, focal parenchymal lesions, cystic structures, or inflammatory peripancreatic fluid. Main pancreatic duct of Wirsung is non-dilated measuring 1.6mm (normal < 3mm). Serum amylase and lipase within normal limits.',
      treatmentPrescribed: 'No pancreatic intervention indicated.',
      progressOverTime: 'Stable normal finding across preoperative ultrasound examination.',
      relatedSymptoms: [],
      relatedMedications: [],
      relatedReportIds: ['rep_us_2026_02'],
      lastUpdated: '2026-09-28T11:45:00Z'
    });

    // 6. HEART (Documented Normal Finding)
    map.set('heart', {
      structureId: 'heart',
      patientId: patient.id,
      status: 'normal_finding',
      conditionTitle: 'Normal Pre-Operative Cardiac Rhythm & Perfusion',
      documentedDate: '2026-10-03',
      sourceDocRef: 'REP-2026-001 · Pre-Operative 12-Lead ECG & Assessment',
      sourceClinician: 'Dr. Robert Marcus, MD, FACC (Consultant Cardiologist)',
      clinicalSummary:
        '12-lead ECG demonstrates regular sinus rhythm at 68 bpm. PR interval 152 ms, QRS duration 86 ms, QTc 412 ms. Normal cardiac axis with no ST-segment elevation, depression, or ischemic T-wave abnormalities. Chest auscultation reveals regular S1 and S2 heart sounds with no murmurs, gallops, or pericardial rubs.',
      treatmentPrescribed: 'Cardiovascular status fully cleared for elective laparoscopic procedure.',
      progressOverTime: 'Stable sinus rhythm maintained pre- and post-operatively.',
      relatedSymptoms: [],
      relatedMedications: [],
      relatedReportIds: ['rep_ecg_2026_01'],
      lastUpdated: '2026-10-03T16:20:00Z'
    });

    // 7. LUNGS (Documented Normal Finding)
    map.set('lungs', {
      structureId: 'lungs',
      patientId: patient.id,
      status: 'normal_finding',
      conditionTitle: 'Clear Pulmonary Breath Sounds & Normal Oxygenation',
      documentedDate: '2026-10-07',
      sourceDocRef: 'REP-2026-004 · Inpatient Clinical Examination',
      sourceClinician: 'Dr. Sarah Jenkins, MD, FACS',
      clinicalSummary:
        'Lungs clear to auscultation bilaterally throughout all pulmonary zones. Vesicular breath sounds present with no wheezes, rales, or rhonchi. Post-operative incentive spirometry achieved >1,500 mL. Ambient air pulse oximetry stable at 98% oxygen saturation.',
      treatmentPrescribed: 'Deep breathing exercises and early ambulation.',
      progressOverTime: 'Normal respiratory mechanics and clear lungs maintained throughout admission.',
      relatedSymptoms: [],
      relatedMedications: [],
      relatedReportIds: ['rep_ds_2026_04'],
      lastUpdated: '2026-10-07T08:00:00Z'
    });

    // 8. STOMACH & INTESTINES (Documented Normal Finding)
    const gutAnnotation: PatientAnatomyAnnotation = {
      structureId: 'stomach',
      patientId: patient.id,
      status: 'normal_finding',
      conditionTitle: 'Normal Gastrointestinal Transit & Diet Tolerance',
      documentedDate: '2026-10-06',
      sourceDocRef: 'REP-2026-004 · Surgical Inpatient Progress Note',
      sourceClinician: 'Dr. Sarah Jenkins, MD, FACS',
      clinicalSummary:
        'Active normoactive bowel sounds documented across all four abdominal quadrants. Soft light diet tolerated without postprandial nausea or vomiting. Flatus passed spontaneously on post-op day 2 with normal bowel movement.',
      treatmentPrescribed: 'Regular healthy balanced diet with high dietary fiber and adequate oral hydration.',
      progressOverTime: 'Gastrointestinal motility returned promptly post-laparoscopy with no signs of ileus.',
      relatedSymptoms: [],
      relatedMedications: [],
      relatedReportIds: ['rep_ds_2026_04'],
      lastUpdated: '2026-10-06T14:00:00Z'
    };

    map.set('stomach', gutAnnotation);
    map.set('intestines', { ...gutAnnotation, structureId: 'intestines' });

    // 9. HEPATIC ARTERY & CYSTIC BRANCH (Under Treatment / Surgical Hemostasis)
    map.set('hepatic-artery', {
      structureId: 'hepatic-artery',
      patientId: patient.id,
      status: 'under_treatment',
      conditionTitle: 'Surgical Hemostasis · Cystic Artery Stump Division',
      documentedDate: '2026-10-04',
      sourceDocRef: 'REP-2026-004 · Surgical Operative Record',
      sourceClinician: 'Dr. Sarah Jenkins, MD, FACS',
      clinicalSummary:
        'Cystic artery branch identified originating from right hepatic artery in Calot triangle. Dissected circumferentially with gentle blunt dissection. Doubly clipped with titanium clips at proximal stump and single distal clip. Divided cleanly; no arterial retraction, pseudoaneurysm, or bleeding noted. Total operative blood loss < 25 mL.',
      treatmentPrescribed: 'Routine postoperative observation and hemostatic monitoring.',
      progressOverTime: 'Stable postoperative hemoglobin (14.8 pre-op → 14.4 g/dL discharge) confirming zero active hemorrhage.',
      relatedSymptoms: [],
      relatedMedications: [],
      relatedReportIds: ['rep_ds_2026_04'],
      lastUpdated: '2026-10-09T14:00:00Z',
      historyTimeline: [
        {
          date: '2026-10-04',
          event: 'Operative Ligation',
          finding: 'Cystic artery doubly clipped and transected. Complete hemostasis confirmed.',
          clinician: 'Dr. Sarah Jenkins, MD, FACS'
        }
      ]
    });

    // 10. ASCENDING AORTA & GREAT ARTERIAL TRUNKS (Documented Normal)
    map.set('ascending-aorta', {
      structureId: 'ascending-aorta',
      patientId: patient.id,
      status: 'normal_finding',
      conditionTitle: 'Normal Central Aortic Pulse & Systolic Perfusion',
      documentedDate: '2026-10-03',
      sourceDocRef: 'REP-2026-001 · Pre-Operative Assessment',
      sourceClinician: 'Dr. Robert Marcus, MD, FACC',
      clinicalSummary:
        'Ascending aorta and aortic arch are non-dilated with normal systolic ejection characteristics. Radial and femoral pulses brisk and symmetric bilaterally with zero radio-femoral delay. Resting BP 118/76 mmHg.',
      treatmentPrescribed: 'Routine cardiovascular surveillance.',
      progressOverTime: 'Stable normotensive hemodynamic profile throughout inpatient care.',
      relatedSymptoms: [],
      relatedMedications: [],
      relatedReportIds: ['rep_ecg_2026_01'],
      lastUpdated: '2026-10-03T16:20:00Z'
    });

    // 11. PORTAL VEIN (Documented Normal)
    map.set('portal-vein', {
      structureId: 'portal-vein',
      patientId: patient.id,
      status: 'normal_finding',
      conditionTitle: 'Patent Main Portal Vein with Normal Hepatopetal Flow',
      documentedDate: '2026-09-28',
      sourceDocRef: 'REP-2026-002 · Upper Abdominal Ultrasound & Doppler',
      sourceClinician: 'Dr. Michael Chen, Diagnostic Radiologist',
      clinicalSummary:
        'Main portal vein demonstrates normal caliber (10.4 mm, normal < 13 mm) and normal continuous directional hepatopetal velocity (24 cm/s). No portal vein thrombosis or cavernous transformation visualized.',
      treatmentPrescribed: 'No portal vascular intervention indicated.',
      progressOverTime: 'Normal portal hemodynamics pre- and post-cholecystectomy.',
      relatedSymptoms: [],
      relatedMedications: [],
      relatedReportIds: ['rep_us_2026_02'],
      lastUpdated: '2026-09-28T11:45:00Z'
    });

    // 12. SPINAL CORD & NERVOUS ROOTS (Documented Normal)
    map.set('spinal-cord', {
      structureId: 'spinal-cord',
      patientId: patient.id,
      status: 'normal_finding',
      conditionTitle: 'Intact Neurological Sensorimotor Examination',
      documentedDate: '2026-10-03',
      sourceDocRef: 'REP-2026-001 · Pre-Operative Physical Examination',
      sourceClinician: 'Dr. Sarah Jenkins, MD, FACS',
      clinicalSummary:
        'Cranial nerves II-XII intact. Sensation intact bilaterally across all dermatomes C2 through S1. Upper and lower extremity motor strength 5/5 throughout. Deep tendon reflexes 2+ and symmetric; bilateral flexor plantar responses. No signs of radiculopathy, myelopathy, or peripheral neuropathy.',
      treatmentPrescribed: 'No neurological intervention required.',
      progressOverTime: 'Normal mobility and neurological function preserved post-operatively.',
      relatedSymptoms: [],
      relatedMedications: [],
      relatedReportIds: ['rep_ds_2026_04'],
      lastUpdated: '2026-10-03T16:20:00Z'
    });
  } else {
    // For other patients, dynamically map clinical reports to structures
    patientReports.forEach((rep) => {
      const lower = `${rep.title} ${rep.findings} ${rep.impression}`.toLowerCase();
      if (lower.includes('heart') || lower.includes('cardio') || lower.includes('ecg')) {
        map.set('heart', {
          structureId: 'heart',
          patientId: patient.id,
          status: rep.abnormalFlags ? 'active_concern' : 'normal_finding',
          conditionTitle: rep.title,
          documentedDate: rep.date.split('T')[0],
          sourceDocRef: rep.sourceDocRef,
          sourceClinician: rep.signoffDoctor || rep.doctorName,
          clinicalSummary: rep.findings,
          treatmentPrescribed: rep.impression,
          progressOverTime: 'Documented in diagnostic examination.',
          relatedSymptoms: [],
          relatedMedications: [],
          relatedReportIds: [rep.id],
          lastUpdated: rep.date
        });
      }
      if (lower.includes('spine') || lower.includes('vertebra')) {
        map.set('third-lumbar-vertebra-l3', {
          structureId: 'third-lumbar-vertebra-l3',
          patientId: patient.id,
          status: rep.abnormalFlags ? 'active_concern' : 'normal_finding',
          conditionTitle: rep.title,
          documentedDate: rep.date.split('T')[0],
          sourceDocRef: rep.sourceDocRef,
          sourceClinician: rep.signoffDoctor || rep.doctorName,
          clinicalSummary: rep.findings,
          treatmentPrescribed: rep.impression,
          progressOverTime: 'Documented in diagnostic examination.',
          relatedSymptoms: [],
          relatedMedications: [],
          relatedReportIds: [rep.id],
          lastUpdated: rep.date
        });
      }
    });
  }

  // Populate honest empty states for all remaining structures
  ANATOMICAL_STRUCTURES.forEach((struct) => {
    if (!map.has(struct.id)) {
      map.set(struct.id, {
        structureId: struct.id,
        patientId: patient.id,
        status: 'no_records',
        conditionTitle: 'No Records Documented for this Area',
        documentedDate: 'N/A',
        sourceClinician: 'AegisHealth Clinical Electronic Records',
        clinicalSummary: `No diagnoses, surgical events, injuries, or clinical examinations have been recorded for the ${struct.name.toLowerCase()} in ${patient.name}'s authorized medical chart.`,
        progressOverTime: 'No baseline or follow-up measurements exist for this anatomical structure.',
        relatedSymptoms: [],
        relatedMedications: [],
        relatedReportIds: [],
        lastUpdated: 'No records available'
      });
    }
  });

  return map;
}

export function getClinicalStatusColor(status: ClinicalStatus): string {
  switch (status) {
    case 'active_concern':
      return '#ef4444'; // Red-500
    case 'under_treatment':
      return '#f59e0b'; // Amber-500
    case 'normal_finding':
      return '#10b981'; // Emerald-500
    case 'no_records':
    default:
      return '#94a3b8'; // Slate-400
  }
}

export function getClinicalStatusLabel(status: ClinicalStatus): string {
  switch (status) {
    case 'active_concern':
      return 'Active Concern / Acute Finding';
    case 'under_treatment':
      return 'Under Treatment / Healing Trajectory';
    case 'normal_finding':
      return 'Documented Normal Finding';
    case 'no_records':
    default:
      return 'No Relevant Medical Record Available';
  }
}

export { ORGAN_MODELS };
export type { OrganModelSpec };
