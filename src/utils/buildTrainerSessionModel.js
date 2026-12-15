// Import the number reader shared by the models.
import { toNumber } from './buildDashboardModel';

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Build the plain session of the screen from one backend session; it never throws for missing or wrongly typed fields.
export function buildTrainerSession(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const trainer = source.trainer && typeof source.trainer === 'object' ? source.trainer : {};
  const member = source.member && typeof source.member === 'object' ? source.member : {};
  return {
    id: source.id ?? null,
    status: toText(source.status).toLowerCase(),
    scheduledAt: toText(source.scheduled_at),
    durationMinutes: toNumber(source.duration_minutes, null),
    trainerId: trainer.id ?? null,
    trainerName: toText(trainer.name),
    memberName: toText(member.name),
    memberEmail: toText(member.email),
    focusArea: toText(source.focus_area),
    notes: toText(source.notes),
    amount: toNumber(source.amount_charged, null),
    rescheduledFrom: toText(source.rescheduled_from),
    changeNote: toText(source.change_note),
  };
}
