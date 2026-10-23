export type AnatomicalSystem =
  | 'all'
  | 'skeletal'
  | 'muscular'
  | 'cardiovascular'
  | 'nervous'
  | 'respiratory'
  | 'digestive'
  | 'urinary'
  | 'organ';

export type AnatomicalRegion =
  | 'head_neck'
  | 'chest'
  | 'abdomen'
  | 'pelvis'
  | 'upper_extremities'
  | 'lower_extremities'
  | 'back';

export type ClinicalStatus =
  | 'active_concern'
  | 'under_treatment'
  | 'normal_finding'
  | 'no_records';

export interface AnatomicalStructure {
  id: string;
  name: string;
  latinName: string;
  system: 'muscular' | 'skeletal' | 'organ' | 'cardiovascular' | 'nervous' | 'respiratory' | 'digestive' | 'urinary' | 'lymphatic';
  region: AnatomicalRegion;
  viewAspect: 'anterior' | 'posterior' | 'both';
  description: string;
  anatomicalRole: string;
  position: [number, number, number]; // [x, y, z] in standard 3D anatomical space
  scale?: [number, number, number];
  rotation?: [number, number, number];
  geometryType?: string;
  vesselType?: 'artery' | 'vein' | 'conduit';
}

export interface SystemLayerVisibility {
  skeletal: boolean;
  muscular: boolean;
  cardiovascular: boolean;
  nervous: boolean;
  organs: boolean;
  circulationMode: boolean;
  vesselFilter: 'all' | 'arteries' | 'veins';
}

export interface PostOpRecoveryRecord {
  patientId: string;
  encounterId: string;
  procedureName: string;
  surgeryDate: string;
  estimatedBloodLossMl: number;
  estimatedBloodLossText: string;
  bloodLossCategory: 'minimal' | 'moderate' | 'excessive';
  hemostasisMethod: string;
  operativeSiteDescription: string;
  associatedStructureId: string;
  surgeon: string;
  sourceReportRef: string;
  serialHemoglobin: Array<{
    date: string;
    label: string;
    hbGdl: number;
    hctPercent: number;
    refRangeHb: string;
    refRangeHct: string;
    sourceReportId: string;
  }>;
  vitalsPostOp: {
    bloodPressure: string;
    pulseBpm: number;
    oxygenSatPercent: number;
    temperatureC: number;
    perfusionStatus: string;
    urineOutputMlHr: string;
  };
  operativeNotes: string;
  clinicalCaveat: string;
}

export interface PatientAnatomyAnnotation {
  structureId: string;
  patientId: string;
  status: ClinicalStatus;
  conditionTitle: string;
  documentedDate: string;
  sourceDocRef?: string;
  sourceClinician: string;
  clinicalSummary: string; // "What was recorded?"
  treatmentPrescribed?: string; // "What treatment has been prescribed?"
  progressOverTime?: string; // "What changes have been recorded over time?"
  relatedSymptoms: string[];
  relatedMedications: Array<{
    id: string;
    name: string;
    dosage: string;
    rxNumber: string;
    instructions: string;
  }>;
  relatedReportIds: string[];
  lastUpdated: string;
  requiresDoctorReview?: boolean;
  historyTimeline?: Array<{
    date: string;
    event: string;
    finding: string;
    clinician: string;
  }>;
}
