// RISA takes orders Friday – Sunday, 10:00am – 8:00pm, Ghana time.
// Everything is worked out in Africa/Accra time so a customer's phone
// time zone doesn't matter.

export const OPEN_HOUR = 10; // 10:00am
export const CLOSE_HOUR = 20; // 8:00pm
export const HOURS_LABEL = "Friday – Sunday, 10:00am – 8:00pm";

const OPEN_DAYS = new Set([5, 6, 0]); // Fri, Sat, Sun (0 = Sunday)
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKDAY_INDEX: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

export interface OpenStatus {
  open: boolean;
  /** Short line, e.g. "Open now · until 8:00pm" or "Closed · opens Friday 10:00am" */
  short: string;
  /** Very short, for the bottom bar, e.g. "Closed · opens Fri 10am" */
  bar: string;
  /** When ordering next opens, e.g. "today at 10:00am", "tomorrow at 10:00am", "on Friday at 10:00am" */
  nextOpen: string;
}

function accraClock(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Accra",
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    day: WEEKDAY_INDEX[get("weekday")] ?? now.getUTCDay(),
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export function getOpenStatus(now: Date = new Date()): OpenStatus {
  const { day, minutes } = accraClock(now);
  const openAt = OPEN_HOUR * 60;
  const closeAt = CLOSE_HOUR * 60;

  if (OPEN_DAYS.has(day) && minutes >= openAt && minutes < closeAt) {
    return { open: true, short: "Open now · until 8:00pm", bar: "Open until 8pm", nextOpen: "now" };
  }

  // Find the next opening day (today counts only if it's before 10:00am).
  let offset = OPEN_DAYS.has(day) && minutes < openAt ? 0 : 1;
  while (!OPEN_DAYS.has((day + offset) % 7)) offset++;
  const nextDay = DAY_NAMES[(day + offset) % 7];

  const nextOpen =
    offset === 0 ? "today at 10:00am" : offset === 1 ? "tomorrow at 10:00am" : `on ${nextDay} at 10:00am`;
  const shortWhen = offset === 0 ? "today 10:00am" : offset === 1 ? "tomorrow 10:00am" : `${nextDay} 10:00am`;

  const barWhen = offset === 0 ? "today" : offset === 1 ? "tomorrow" : nextDay.slice(0, 3);
  return { open: false, short: `Closed · opens ${shortWhen}`, bar: `Closed · opens ${barWhen} 10am`, nextOpen };
}
