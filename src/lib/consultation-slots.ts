export const CONSULTATION_TIME_SLOTS = [
  "10:00",
  "11:00",
  "12:00",
  "15:00",
  "16:00",
  "17:00",
] as const;

export type ConsultationTimeSlot = (typeof CONSULTATION_TIME_SLOTS)[number];

export interface AvailableDateOption {
  dateStr: string; // YYYY-MM-DD (Asia/Dhaka)
  weekdayLabelEn: string;
  weekdayLabelBn: string;
  displayEn: string;
  displayBn: string;
}

const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000; // Asia/Dhaka is UTC+06:00 (no DST)

const WEEKDAY_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAY_BN = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"];
const MONTH_EN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getDhakaTodayParts(): { year: number; month: number; day: number } {
  const dhakaNow = new Date(Date.now() + DHAKA_OFFSET_MS);
  return {
    year: dhakaNow.getUTCFullYear(),
    month: dhakaNow.getUTCMonth() + 1,
    day: dhakaNow.getUTCDate(),
  };
}

function formatYmd(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Returns selectable consultation dates for the next 14 calendar days
 * starting from today (Asia/Dhaka), excluding Fridays (weekday === 5).
 */
export function getAvailableConsultationDates(): AvailableDateOption[] {
  const { year, month, day } = getDhakaTodayParts();
  const baseUtc = Date.UTC(year, month - 1, day);
  const results: AvailableDateOption[] = [];

  for (let offset = 0; offset < 14; offset++) {
    const d = new Date(baseUtc + offset * 24 * 60 * 60 * 1000);
    const weekday = d.getUTCDay();
    if (weekday === 5) continue; // Closed on Friday

    const y = d.getUTCFullYear();
    const m = d.getUTCMonth() + 1;
    const dd = d.getUTCDate();
    const dateStr = formatYmd(y, m, dd);

    results.push({
      dateStr,
      weekdayLabelEn: WEEKDAY_EN[weekday],
      weekdayLabelBn: WEEKDAY_BN[weekday],
      displayEn: `${WEEKDAY_EN[weekday]}, ${dd} ${MONTH_EN[m - 1]} ${y}`,
      displayBn: `${WEEKDAY_BN[weekday]}, ${dd} ${MONTH_EN[m - 1]} ${y}`,
    });
  }

  return results;
}

export function isValidConsultationDate(dateStr: string): {
  valid: boolean;
  reason?: string;
} {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { valid: false, reason: "Invalid date format." };
  }

  const [y, m, d] = dateStr.split("-").map(Number);
  const targetUtc = Date.UTC(y, m - 1, d);
  const check = new Date(targetUtc);
  if (
    check.getUTCFullYear() !== y ||
    check.getUTCMonth() + 1 !== m ||
    check.getUTCDate() !== d
  ) {
    return { valid: false, reason: "Invalid calendar date." };
  }

  if (check.getUTCDay() === 5) {
    return {
      valid: false,
      reason: "Our advisory desk is closed on Fridays. Please choose another day.",
    };
  }

  const today = getDhakaTodayParts();
  const todayUtc = Date.UTC(today.year, today.month - 1, today.day);
  const diffDays = Math.round((targetUtc - todayUtc) / (24 * 60 * 60 * 1000));

  if (diffDays < 0) {
    return { valid: false, reason: "Past dates cannot be booked." };
  }
  if (diffDays >= 14) {
    return {
      valid: false,
      reason: "Please select a date within the next 14 days.",
    };
  }

  return { valid: true };
}

export function isValidTimeSlot(slot: string): slot is ConsultationTimeSlot {
  return (CONSULTATION_TIME_SLOTS as readonly string[]).includes(slot);
}

/**
 * Converts a Dhaka date (YYYY-MM-DD) + slot (HH:mm) to a UTC Date object for Prisma `scheduledAt`.
 */
export function dhakaSlotToUtcDate(dateStr: string, timeSlot: string): Date {
  return new Date(`${dateStr}T${timeSlot}:00+06:00`);
}

export function formatSlotLabel(slot: string): string {
  const map: Record<string, string> = {
    "10:00": "10:00 AM",
    "11:00": "11:00 AM",
    "12:00": "12:00 PM",
    "15:00": "3:00 PM",
    "16:00": "4:00 PM",
    "17:00": "5:00 PM",
  };
  return map[slot] ?? slot;
}
