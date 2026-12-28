import type {
  OpeningHours,
  Weekday,
  OpeningInterval,
} from "../types/openingHours.type";
export function isFullDay({ opens, closes }: OpeningInterval) {
  return opens === "00:00" && closes === "00:00";
}

export function isCurrentlyOpen(
  hours: OpeningHours,
  now = new Date(),
): boolean {
  return getCurrentClosingTime(hours, now) !== undefined;
}
function weekday(date: Date): Weekday {
  return ((date.getDay() + 6) % 7) as Weekday;
}

export function weekdayToString(weekday: Weekday) {
  /* TODO: tilføj kode til at snakke med oversættelsen i db */
  const dictionary = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  return dictionary[weekday];
}

export function openingHoursToday(
  openingHours: OpeningHours,
  now = new Date(),
): OpeningInterval[] {
  return openingHours.weekly[weekday(now) as Weekday];
}

export function getCurrentClosingTime(
  hours: OpeningHours,
  now = new Date(),
): string | undefined {
  const time = now.toTimeString().slice(0, 5);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  return (
    openingHoursToday(hours, now).find(
      (hour) => isFullDay(hour) ||
        (hour.opens <= time && (time < hour.closes || hour.closes < hour.opens)),
    )?.closes ??
    openingHoursToday(hours, yesterday).find(
      ({ opens, closes }) => closes < opens && time < closes,
    )?.closes
  );
}

export function getNextOpeningTime(
  hours: OpeningHours,
  now = new Date(),
): string | undefined {
  const time = now.toTimeString().slice(0, 5);
  const date = new Date(now);

  for (let offset = 0; offset <= 7; offset++) {
    const next = openingHoursToday(hours, date)
      .filter((hour) => isFullDay(hour) || hour.opens !== hour.closes)
      .map(({ opens }) => opens)
      .sort()
      .find((opens) => offset > 0 || opens > time);

    if (next !== undefined) {
      const day = offset === 0 ? "today" : weekdayToString(weekday(date));
      return `${day} at ${next}`;
    }

    date.setDate(date.getDate() + 1);
  }

  return undefined;
}
