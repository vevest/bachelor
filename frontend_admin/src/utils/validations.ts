import type { OpeningHourRow } from "../types/service.type";

export const serviceEmailMaxLength = 50;

export function validToken(value: string | null): value is string {
  return !!value && /^[A-Za-z0-9_-]{43}$/.test(value);
}

function email(value: string, max = 255) {
  return value.length <= max && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)
    ? "" : `Enter a valid email address (maximum ${max} characters).`;
}

function username(value: string) {
  return value.length >= 2 && value.length <= 20 && !value.includes("@")
    ? "" : "Use 2–20 characters without @.";
}

export function fieldError(name: string, raw: string, password: string) {
  const value = raw.trim();
  switch (name) {
    case "account_login":
      return value.includes("@") ? email(value) : username(value);
    case "account_username":
      return username(value);
    case "account_email":
      return email(value);
    case "account_password":
      return raw.length >= 8 && raw.length <= 50 ? "" : "Use 8–50 characters.";
    case "account_password_confirm":
      return raw === password ? "" : "Passwords do not match.";
    case "service_email":
      return email(value, serviceEmailMaxLength);
    case "service_phone":
      return !value || /^\+?[0-9](?:[ -]?[0-9]){6,14}$/.test(value)
        ? "" : "Enter at least 7 digits. Use only a leading +, spaces or hyphens.";
    case "service_website":
      if (!value) return "";
      try {
        const url = new URL(value);
        if (/^https?:\/\/[^/]/i.test(value) && !/[\s\\]/.test(value)
          && !url.username && !url.password && url.port !== "0") return "";
      } catch {
        // Show the same hint for malformed URLs and unsupported schemes.
      }
      return "Enter a full website address starting with http:// or https://.";
    case "service_zip":
      return /^[0-9]{4}$/.test(value) ? "" : "Enter a four-digit ZIP code.";
    case "service_name":
    case "service_street":
    case "service_city":
      return value.length >= 2 ? "" : "Enter at least two characters.";
    case "service_street_number":
    case "post_title":
    case "post_content":
      return value ? "" : "This field cannot be blank.";
    default:
      return "";
  }
}

function minutes(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

export function hoursError(rows: OpeningHourRow[]) {
  const week = 7 * 1440;
  const intervals: { start: number; end: number; day: string }[] = [];
  for (const row of rows) {
    if (!row.open) continue;
    const day = row.day_name;
    const time = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (!time.test(row.start_time) || !time.test(row.end_time)) {
      return `Enter both times for ${day}.`;
    }
    const start = minutes(row.start_time);
    const end = minutes(row.end_time);
    if (start === end && start !== 0) {
      return `Use 00:00–00:00 for a 24-hour day on ${day}.`;
    }
    const offset = (row.day_name_fk - 1) * 1440;
    const stop = offset + end + (end <= start ? 1440 : 0);
    intervals.push({ start: offset + start, end: Math.min(stop, week), day });
    if (stop > week) intervals.push({ start: 0, end: stop - week, day });
  }
  intervals.sort((a, b) => a.start - b.start);
  for (let i = 1; i < intervals.length; i++) {
    if (intervals[i].start < intervals[i - 1].end) {
      return `Opening hours overlap on ${intervals[i].day}.`;
    }
  }
  return "";
}
