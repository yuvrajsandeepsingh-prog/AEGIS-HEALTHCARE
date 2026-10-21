import { CareTask } from '../types';

/**
 * Returns a precise, clinically accurate label for a care event
 * based on whether it is a Home Care Visit or Inpatient Ward event,
 * and the specific task type.
 */
export function getCareEventLabel(task: CareTask): string {
  const isHomeVisit =
    task.careSetting === 'home_care_visit' ||
    Boolean(task.completedByStaffName && task.completedByStaffName.toLowerCase().includes('home care')) ||
    Boolean(task.roomNumber && task.roomNumber.toLowerCase().includes('home')) ||
    Boolean(task.title && task.title.toLowerCase().includes('home care'));

  if (isHomeVisit) {
    switch (task.taskType) {
      case 'wound_dressing':
        return 'Home Care Visit (Wound Dressing & Inspection)';
      case 'medication':
        return 'Home Care Visit (Medication Administration)';
      case 'lab_test':
        return 'Home Care Visit (Blood Draw / Phlebotomy)';
      case 'vital_signs':
        return 'Home Care Visit (Vital Signs Assessment)';
      case 'physiotherapy':
        return 'Home Care Visit (Physical Therapy & Mobility)';
      default:
        return 'Home Care Visit';
    }
  }

  switch (task.taskType) {
    case 'wound_dressing':
      return 'Wound Dressing & Inspection';
    case 'medication':
      return 'Medication Administration';
    case 'lab_test':
      return 'Diagnostic Laboratory Blood Draw';
    case 'physiotherapy':
      return 'Corridor Ambulation & Mobility Session';
    case 'vital_signs':
      return 'Inpatient Vital Signs Monitoring';
    case 'discharge_eval':
      return 'Post-Discharge Recovery Evaluation';
    default:
      return 'Clinical Care Event';
  }
}

/**
 * Returns a concise label suitable for badges and alert headings.
 */
export function getShortEventLabel(task: CareTask): string {
  const isHomeVisit =
    task.careSetting === 'home_care_visit' ||
    Boolean(task.completedByStaffName && task.completedByStaffName.toLowerCase().includes('home care')) ||
    Boolean(task.roomNumber && task.roomNumber.toLowerCase().includes('home')) ||
    Boolean(task.title && task.title.toLowerCase().includes('home care'));

  if (isHomeVisit) {
    return 'Home Care Visit';
  }

  switch (task.taskType) {
    case 'wound_dressing':
      return 'Wound Dressing';
    case 'medication':
      return 'Medication Admin';
    case 'lab_test':
      return 'Lab Blood Draw';
    case 'physiotherapy':
      return 'Physical Therapy';
    case 'vital_signs':
      return 'Vital Signs';
    default:
      return 'Care Procedure';
  }
}

/**
 * Returns the care setting badge text and styling flag.
 */
export function getCareSettingDescriptor(task: CareTask): {
  label: string;
  isHome: boolean;
  locationText: string;
} {
  const isHomeVisit =
    task.careSetting === 'home_care_visit' ||
    Boolean(task.completedByStaffName && task.completedByStaffName.toLowerCase().includes('home care')) ||
    Boolean(task.roomNumber && task.roomNumber.toLowerCase().includes('home')) ||
    Boolean(task.title && task.title.toLowerCase().includes('home care'));

  if (isHomeVisit) {
    return {
      label: 'Home Care Visit',
      isHome: true,
      locationText: 'Patient Residence · Post-Discharge Home Care Protocol'
    };
  }

  return {
    label: 'Inpatient Ward Bedside',
    isHome: false,
    locationText: task.roomNumber || 'Ward 4B Inpatient Bed'
  };
}
