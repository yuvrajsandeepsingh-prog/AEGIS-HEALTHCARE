import { PostOpRecoveryRecord } from '../types/anatomy';

export const PATIENT_POST_OP_RECOVERY_RECORDS: Record<string, PostOpRecoveryRecord> = {
  // Authenticated patient David Vance (#PT-84291)
  pat_david_vance: {
    patientId: 'pat_david_vance',
    encounterId: 'enc_10492',
    procedureName: 'Elective Four-Port Laparoscopic Cholecystectomy',
    surgeryDate: '2026-10-04 10:15 - 11:20 AM',
    estimatedBloodLossMl: 20,
    estimatedBloodLossText: '< 25 mL (minimal / physiological)',
    bloodLossCategory: 'minimal',
    hemostasisMethod: 'Double titanium clips on cystic artery; bipolar electrocautery of liver bed',
    operativeSiteDescription:
      'Gallbladder fossa (inferior surface of liver segment IVB/V) and Calot triangle. Cystic artery identified, dissected circumferentially, doubly clipped proximally, clipped once distally, and divided sharply. Cystic duct cleared and doubly clipped with Hem-o-lok. Gallbladder dissected retrograde from liver bed with electrocautery. Bed inspected under 12 mmHg pneumoperitoneum and again under low pressure (8 mmHg); absolute hemostasis confirmed without bile stain.',
    associatedStructureId: 'gallbladder',
    surgeon: 'Dr. Sarah Jenkins, MD, FACS (Chief of General Surgery)',
    sourceReportRef: 'REP-2026-004 · Operative Surgical Record',
    serialHemoglobin: [
      {
        date: '2026-10-03',
        label: 'Pre-Operative Baseline',
        hbGdl: 14.8,
        hctPercent: 44.1,
        refRangeHb: '13.5 - 17.5 g/dL',
        refRangeHct: '41.0 - 50.0 %',
        sourceReportId: 'rep_cbc_preop'
      },
      {
        date: '2026-10-05',
        label: 'Post-Op Day 1',
        hbGdl: 14.2,
        hctPercent: 42.5,
        refRangeHb: '13.5 - 17.5 g/dL',
        refRangeHct: '41.0 - 50.0 %',
        sourceReportId: 'rep_cbc_pod1'
      },
      {
        date: '2026-10-07',
        label: 'Inpatient Discharge',
        hbGdl: 14.4,
        hctPercent: 43.0,
        refRangeHb: '13.5 - 17.5 g/dL',
        refRangeHct: '41.0 - 50.0 %',
        sourceReportId: 'rep_cbc_discharge'
      }
    ],
    vitalsPostOp: {
      bloodPressure: '118/76 mmHg',
      pulseBpm: 68,
      oxygenSatPercent: 98,
      temperatureC: 36.8,
      perfusionStatus: 'Warm extremities, capillary refill < 2 sec, radial pulses strong bilaterally',
      urineOutputMlHr: '65 mL/hr (adequate renal perfusion)'
    },
    operativeNotes:
      'No inadvertent organ puncture, thermal injury, or ductal compromise. Pneumoperitoneum fully evacuated at completion of case. Fascial defect closed at 10mm umbilical port with 0-Vicryl suture. Local bupivacaine 0.5% infiltrated at all 4 port entry sites. Patient extubated without difficulty and transferred to PACU in hemodynamically stable condition.',
    clinicalCaveat:
      'Documented clinical records show standard minimal operative blood loss (<25 mL) with stable serial hemoglobin (14.8 → 14.2 → 14.4 g/dL). Blood circulation animations in the 3D model represent educational physiological flow pathways and do not reflect real-time hemodynamic sensor telemetry.'
  }
};

export function getPatientPostOpRecovery(patientId: string): PostOpRecoveryRecord | null {
  if (PATIENT_POST_OP_RECOVERY_RECORDS[patientId]) {
    return PATIENT_POST_OP_RECOVERY_RECORDS[patientId];
  }
  // Default fallback for David Vance if accessed via MRN
  if (patientId.includes('david') || patientId.includes('PT-84291') || patientId === 'pat_david_vance') {
    return PATIENT_POST_OP_RECOVERY_RECORDS['pat_david_vance'];
  }
  return null;
}
