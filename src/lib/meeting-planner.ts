import { getTimeZoneOffsetMinutes, getTimeZoneParts, detectLocalTimeIssue } from "./time-utils";

export type MeetingParticipant = { id: string; citySlug: string; timezone: string; workStart: number; workEnd: number; workDays: number[] };
export type SlotEvaluation = { utcHour: number; okCount: number; allOk: boolean; perParticipant: Array<{ id: string; withinHours: boolean; inconvenient: boolean; issue: "ok" | "nonexistent" | "ambiguous"; localHour: number; workDay: boolean }> };

export function evaluateMeetingSlots(date: string, durationMinutes: number, participants: MeetingParticipant[]): SlotEvaluation[] {
  const out: SlotEvaluation[] = [];
  for (let utcHour = 0; utcHour < 24; utcHour++) {
    const startUtc = new Date(`${date}T${String(utcHour).padStart(2, "0")}:00:00Z`);
    const endUtc = new Date(startUtc.getTime() + durationMinutes * 60000);
    const perParticipant = participants.map((p) => {
      const start = getTimeZoneParts(startUtc, p.timezone);
      const end = getTimeZoneParts(endUtc, p.timezone);
      const localHour = start.hour + start.minute / 60;
      const endHour = end.hour + end.minute / 60;
      const withinHoursWindow = localHour >= p.workStart && endHour <= p.workEnd && endHour >= localHour;
      const localDate = `${start.year}-${String(start.month).padStart(2,"0")}-${String(start.day).padStart(2,"0")}`;
      const localTime = `${String(start.hour).padStart(2,"0")}:${String(start.minute).padStart(2,"0")}`;
      const endLocalDate = `${end.year}-${String(end.month).padStart(2,"0")}-${String(end.day).padStart(2,"0")}`;
      const endLocalTime = `${String(end.hour).padStart(2,"0")}:${String(end.minute).padStart(2,"0")}`;
      const issueStart = detectLocalTimeIssue(localDate, localTime, p.timezone);
      const issueEnd = detectLocalTimeIssue(endLocalDate, endLocalTime, p.timezone);
      const issue = issueStart !== "ok" ? issueStart : issueEnd;
      const workDay = p.workDays.includes(new Date(Date.UTC(start.year, start.month - 1, start.day)).getUTCDay());
      const withinHours = withinHoursWindow && workDay && issue === "ok";
      const inconvenient = !withinHours && localHour >= Math.max(0, p.workStart - 2) && endHour <= Math.min(24, p.workEnd + 2) && workDay;
      return { id: p.id, withinHours, inconvenient, issue, localHour, workDay };
    });
    const okCount = perParticipant.filter((x) => x.withinHours).length;
    out.push({ utcHour, okCount, allOk: okCount === participants.length && participants.length > 0, perParticipant });
  }
  return out;
}

export function pickBestMeetingSlot(slots: SlotEvaluation[]): SlotEvaluation | null {
  const good = slots.filter((s) => s.allOk);
  if (good.length === 0) return null;
  return [...good].sort((a,b)=>Math.abs(a.utcHour-14)-Math.abs(b.utcHour-14) || a.utcHour-b.utcHour)[0];
}
