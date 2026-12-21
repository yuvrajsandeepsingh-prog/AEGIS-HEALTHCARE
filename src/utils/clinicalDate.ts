import { Appointment, CareTask, PrescriptionMedication } from '../types';

/**
 * Single timezone source matching the fictional demo ISO timestamps (...Z)
 * so clinical times stay consistent across all user machines/locales.
 */
export const CLINICAL_TIMEZONE = 'UTC';

/** Default window (days) within which an upcoming appointment surfaces as a Reminder alert. */
export const APPOINTMENT_REMINDER_WINDOW_DAYS = 7;

export type VerificationDisplayState =
  | 'Awaiting Confirmation'
  | 'Confirmation Window Active'
  | 'Confirmed'
  | 'Disputed'
  | 'Expired'
  | 'Escalated for Review';

export interface CareVerificationMeta {
  state: VerificationDisplayState;
  badgeText: string;
  remainingLabel: string | null;
  isExpired: boolean;
  isUrgent: boolean;
  canConfirm: boolean;
  requiresReviewAction: boolean;
}

/**
 * Parses 12-hour ("01:00 PM", "9:00 AM") or 24-hour ("13:00", "09:30") time strings
 * into minutes since midnight so chronological sorting works accurately across all views.
 */
export function parseTimeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const trimmed = timeStr.trim();
  const match = trimmed.match(/(\d{1,2}):(\d{2})(?:\s*(AM|PM))?/i);
  if (!match) return 0;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const meridiem = match[3]?.toUpperCase();
  if (meridiem === 'PM' && hours < 12) {
    hours += 12;
  } else if (meridiem === 'AM' && hours === 12) {
    hours = 0;
  }
  return hours * 60 + minutes;
}

const PROFESSIONAL_CREDENTIALS = new Set([
  'md',
  'mbbs',
  'ms',
  'facs',
  'do',
  'phd',
  'frcs',
  'mrcp',
  'dnb',
  'dm',
  'mch',
  'rn',
  'bsn',
  'msn',
  'np',
  'pa',
  'pac',
  'facc',
  'faap',
  'jr',
  'sr',
  'ii',
  'iii'
]);

/**
 * Extracts a physician's surname from structured or formatted names while excluding
 * honorifics ("Dr.") and trailing professional credentials ("MD", "MBBS", "MS", "FACS", etc.).
 */
export function formatDoctorLastName(fullName?: string): string {
  if (!fullName) return 'Physician';
  const withoutPrefix = fullName.trim().replace(/^dr\.?\s+/i, '');
  const beforeComma = withoutPrefix.split(',')[0].trim();
  const tokens = beforeComma
    .split(/\s+/)
    .map((t) => t.replace(/[.,;]+$/g, '').trim())
    .filter(Boolean);

  while (tokens.length > 1) {
    const tail = tokens[tokens.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (PROFESSIONAL_CREDENTIALS.has(tail)) {
      tokens.pop();
    } else {
      break;
    }
  }

  return tokens[tokens.length - 1] || beforeComma || fullName.trim();
}

/**
 * Formats patient ward/bed location cleanly without duplicating bed tokens
 * (e.g. "Ward 4B - Bed 402" + "402" -> "Ward 4B · Bed 402").
 */
export function formatPatientLocation(
  patient: { admissionStatus?: string; roomNumber?: string; bedNumber?: string },
  bed?: { roomNumber?: string; bedNumber?: string } | null
): string {
  if (patient.admissionStatus === 'post_discharge') {
    return 'Home Care (Post-Discharge)';
  }
  if (patient.admissionStatus === 'outpatient') {
    return 'Outpatient Follow-Up';
  }

  const rawRoom = (bed?.roomNumber || patient.roomNumber || '').trim();
  const rawBed = (bed?.bedNumber || patient.bedNumber || '').trim();

  if (!rawRoom && !rawBed) {
    return patient.admissionStatus === 'observation' ? 'Observation Unit' : 'Unallocated Inpatient';
  }

  // Normalize "Ward 4B - Bed 402" -> "Ward 4B · Bed 402"
  const cleanRoom = rawRoom.replace(/\s*[-–—]\s*(?=bed\s|room\s|bay\s)/i, ' · ');

  if (!rawBed) return cleanRoom;

  // Avoid duplicating bed number if room string already includes it (e.g. "Bed 402" contains "402")
  const normalizedBedToken = rawBed.replace(/^bed\s*/i, '').trim().toLowerCase();
  const roomLower = cleanRoom.toLowerCase();
  if (
    roomLower.includes(rawBed.toLowerCase()) ||
    (normalizedBedToken && new RegExp(`\\b${normalizedBedToken.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(cleanRoom))
  ) {
    return cleanRoom;
  }

  const bedLabel = /^bed\s/i.test(rawBed) ? rawBed : `Bed ${rawBed}`;
  return cleanRoom ? `${cleanRoom} · ${bedLabel}` : bedLabel;
}

/** Formats YYYY-MM-DD or ISO timestamp as a readable date like "Saturday, October 10, 2026". */
export function formatClinicalDate(
  dateInput: string | Date,
  options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }
): string {
  const d =
    dateInput instanceof Date
      ? dateInput
      : /^\d{4}-\d{2}-\d{2}$/.test(dateInput)
      ? new Date(`${dateInput}T12:00:00Z`)
      : new Date(dateInput);

  if (Number.isNaN(d.getTime())) {
    return typeof dateInput === 'string' ? dateInput : '';
  }
  return new Intl.DateTimeFormat('en-US', {
    ...options,
    timeZone: CLINICAL_TIMEZONE
  }).format(d);
}

/** Formats a short date like "16 Oct 2026". */
export function formatShortClinicalDate(dateInput: string | Date): string {
  return formatClinicalDate(dateInput, {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

/** Formats ISO timestamp or HH:mm string as localized time like "7:35 AM". */
export function formatClinicalTime(timeInput: string | Date): string {
  if (timeInput instanceof Date) {
    if (Number.isNaN(timeInput.getTime())) return '';
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: CLINICAL_TIMEZONE
    }).format(timeInput);
  }

  const trimmed = timeInput.trim();
  if (/^\d{1,2}:\d{2}$/.test(trimmed)) {
    const [hStr, mStr] = trimmed.split(':');
    const temp = new Date(Date.UTC(2026, 9, 10, parseInt(hStr, 10), parseInt(mStr, 10)));
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: CLINICAL_TIMEZONE
    }).format(temp);
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return trimmed;
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: CLINICAL_TIMEZONE
  }).format(parsed);
}

/** Formats a raw ISO timestamp as "Logged at 7:35 AM" or "10 Oct 2026, 7:35 AM". */
export function formatLoggedTimestamp(
  timestampInput?: string,
  simulatedDateKey?: string
): string {
  if (!timestampInput) return 'Completed';
  const trimmed = timestampInput.trim();

  // Simple HH:mm string logged directly in simulated clock
  if (/^\d{1,2}:\d{2}$/.test(trimmed)) {
    return `Logged at ${formatClinicalTime(trimmed)}`;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return trimmed;

  const isoDate = parsed.toISOString().slice(0, 10);
  if (simulatedDateKey && isoDate === simulatedDateKey) {
    return `Logged at ${formatClinicalTime(parsed)}`;
  }

  return `${formatShortClinicalDate(parsed)}, ${formatClinicalTime(parsed)}`;
}

/** Formats an appointment's YYYY-MM-DD + time cleanly. */
export function formatAppointmentDateTime(dateStr: string, timeStr: string): string {
  const formattedDate = formatShortClinicalDate(dateStr);
  return `${formattedDate} · ${timeStr}`;
}

/** Extracts YYYY-MM-DD from an ISO string, date string, or "YYYY-MM-DD HH:mm..." string. */
export function extractDateKey(input?: string): string | null {
  if (!input) return null;
  const match = input.match(/(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : null;
}

/** Whole calendar days from startDate to endDate (UTC calendar math, no DST drift). */
export function daysBetweenDateKeys(startKey: string, endKey: string): number | null {
  const s = new Date(`${startKey}T00:00:00Z`);
  const e = new Date(`${endKey}T00:00:00Z`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return null;
  return Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
}

/** Checks if an appointment is genuinely upcoming relative to the active clinical date. */
export function isAppointmentUpcoming(
  appt: Appointment,
  simulatedDateKey: string
): boolean {
  if (['cancelled', 'declined', 'completed'].includes(appt.status)) {
    return false;
  }
  const apptKey = extractDateKey(appt.date);
  if (!apptKey) return false;
  return apptKey >= simulatedDateKey;
}

/** Checks if an upcoming appointment falls within the configured reminder window. */
export function isAppointmentWithinReminderWindow(
  appt: Appointment,
  simulatedDateKey: string,
  windowDays: number = APPOINTMENT_REMINDER_WINDOW_DAYS
): boolean {
  if (!isAppointmentUpcoming(appt, simulatedDateKey)) return false;
  const apptKey = extractDateKey(appt.date);
  if (!apptKey) return false;
  const diff = daysBetweenDateKeys(simulatedDateKey, apptKey);
  return diff !== null && diff >= 0 && diff <= windowDays;
}

/** Checks whether a prescription is active on the active clinical date (not expired). */
export function isPrescriptionActiveOnDate(
  med: PrescriptionMedication,
  simulatedDateKey: string
): boolean {
  if (med.status !== 'active') return false;
  const endKey = extractDateKey(med.endDate);
  if (endKey && endKey < simulatedDateKey) return false;
  const startKey = extractDateKey(med.startDate);
  if (startKey && startKey > simulatedDateKey) return false;
  return true;
}

/** Computes a clear, policy-compliant care verification state relative to the active clinical clock. */
export function getCareVerificationMeta(
  task: CareTask,
  simulatedNowMs: number
): CareVerificationMeta {
  if (task.status === 'patient_confirmed' || task.status === 'reviewed_by_doctor') {
    return {
      state: 'Confirmed',
      badgeText: task.status === 'reviewed_by_doctor' ? 'Confirmed · Doctor Reviewed' : 'Confirmed',
      remainingLabel: null,
      isExpired: false,
      isUrgent: false,
      canConfirm: false,
      requiresReviewAction: false
    };
  }

  if (task.status === 'disputed') {
    const isEscalated = Boolean(task.doctorReviewNotes) || task.priority === 'urgent';
    return {
      state: isEscalated ? 'Escalated for Review' : 'Disputed',
      badgeText: isEscalated ? 'Escalated for Review' : 'Disputed',
      remainingLabel: null,
      isExpired: false,
      isUrgent: true,
      canConfirm: false,
      requiresReviewAction: true
    };
  }

  if (task.status === 'confirmation_overdue') {
    return {
      state: 'Expired',
      badgeText: 'Verification window expired',
      remainingLabel: 'Expired',
      isExpired: true,
      isUrgent: true,
      canConfirm: false,
      requiresReviewAction: true
    };
  }

  if (task.status === 'staff_recorded_pending_patient') {
    if (!task.confirmationDeadline) {
      return {
        state: 'Awaiting Confirmation',
        badgeText: 'Awaiting Confirmation',
        remainingLabel: '4h window active',
        isExpired: false,
        isUrgent: false,
        canConfirm: true,
        requiresReviewAction: false
      };
    }

    const deadlineMs = new Date(task.confirmationDeadline).getTime();
    if (Number.isNaN(deadlineMs)) {
      return {
        state: 'Awaiting Confirmation',
        badgeText: 'Awaiting Confirmation',
        remainingLabel: null,
        isExpired: false,
        isUrgent: false,
        canConfirm: true,
        requiresReviewAction: false
      };
    }

    const diffMs = deadlineMs - simulatedNowMs;
    if (diffMs <= 0) {
      return {
        state: 'Expired',
        badgeText: 'Verification window expired',
        remainingLabel: 'Expired',
        isExpired: true,
        isUrgent: true,
        canConfirm: false,
        requiresReviewAction: true
      };
    }

    const totalMinutes = Math.ceil(diffMs / 60000);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const remainingLabel = hours > 0 ? `${hours}h ${minutes}m remaining` : `${minutes}m remaining`;

    return {
      state: 'Confirmation Window Active',
      badgeText: `Confirmation Window Active · ${remainingLabel}`,
      remainingLabel,
      isExpired: false,
      isUrgent: totalMinutes <= 60,
      canConfirm: true,
      requiresReviewAction: false
    };
  }

  return {
    state: 'Awaiting Confirmation',
    badgeText: 'Awaiting Confirmation',
    remainingLabel: null,
    isExpired: false,
    isUrgent: false,
    canConfirm: false,
    requiresReviewAction: false
  };
}
