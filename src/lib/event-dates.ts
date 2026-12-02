export type PlannerView = "month" | "week" | "day" | "agenda";
export type PlannerPeriod =
  | ""
  | "today"
  | "tomorrow"
  | "this_week"
  | "this_month"
  | "upcoming"
  | "past";

export type DateRange = {
  start: string | null;
  end: string | null;
};

export function parseIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toISOString().slice(0, 10) === value ? date : null;
}

export function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(value: string, count: number) {
  const date = parseIsoDate(value) ?? new Date();
  date.setUTCDate(date.getUTCDate() + count);
  return isoDate(date);
}

export function todayInBusinessTimezone() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((entry) => entry.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function getWeekStart(value: string) {
  const date = parseIsoDate(value) ?? new Date();
  const weekday = date.getUTCDay();
  date.setUTCDate(date.getUTCDate() - ((weekday + 6) % 7));
  return isoDate(date);
}

export function getPlannerRange(view: PlannerView, value: string): DateRange {
  const selected = parseIsoDate(value) ?? parseIsoDate(todayInBusinessTimezone())!;
  if (view === "day") {
    const date = isoDate(selected);
    return { start: date, end: date };
  }
  if (view === "week") {
    const start = getWeekStart(isoDate(selected));
    return { start, end: addDays(start, 6) };
  }
  if (view === "month") {
    const start = new Date(Date.UTC(selected.getUTCFullYear(), selected.getUTCMonth(), 1));
    const end = new Date(Date.UTC(selected.getUTCFullYear(), selected.getUTCMonth() + 1, 0));
    return { start: isoDate(start), end: isoDate(end) };
  }
  return { start: isoDate(selected), end: addDays(isoDate(selected), 365) };
}

export function getPeriodRange(period: PlannerPeriod): DateRange | null {
  const today = todayInBusinessTimezone();
  if (period === "today") return { start: today, end: today };
  if (period === "tomorrow") {
    const tomorrow = addDays(today, 1);
    return { start: tomorrow, end: tomorrow };
  }
  if (period === "this_week") {
    const start = getWeekStart(today);
    return { start, end: addDays(start, 6) };
  }
  if (period === "this_month") {
    const selected = parseIsoDate(today)!;
    return {
      start: isoDate(new Date(Date.UTC(selected.getUTCFullYear(), selected.getUTCMonth(), 1))),
      end: isoDate(new Date(Date.UTC(selected.getUTCFullYear(), selected.getUTCMonth() + 1, 0))),
    };
  }
  if (period === "upcoming") return { start: today, end: null };
  if (period === "past") return { start: null, end: addDays(today, -1) };
  return null;
}

export function getMonthGridDays(value: string) {
  const selected = parseIsoDate(value) ?? parseIsoDate(todayInBusinessTimezone())!;
  const firstDay = new Date(Date.UTC(selected.getUTCFullYear(), selected.getUTCMonth(), 1));
  const weekday = firstDay.getUTCDay();
  firstDay.setUTCDate(firstDay.getUTCDate() - ((weekday + 6) % 7));
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(firstDay);
    date.setUTCDate(date.getUTCDate() + index);
    return isoDate(date);
  });
}

export function getViewDays(view: PlannerView, value: string) {
  if (view === "month") return getMonthGridDays(value);
  const range = getPlannerRange(view, value);
  if (!range.start || !range.end) return [];
  const days: string[] = [];
  for (let date = range.start; date <= range.end; date = addDays(date, 1)) {
    days.push(date);
  }
  return days;
}
