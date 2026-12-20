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

export function parseTimeToMinutes(timeStr: string): number {
  const match = timeStr.match(/(\d{1,2}):(\d{2})/);
  if (!match) return 0;
  return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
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
