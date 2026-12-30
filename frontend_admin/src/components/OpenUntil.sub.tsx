import { Badge, Flex } from "webcoreui/react";
import type { OpeningHours, OpeningInterval, Weekday } from "../types/openingHours.type";

export function formatHours({ opens, closes }: OpeningInterval) {
  if (opens === "00:00" && closes === "00:00") return "Open 24 hours";
  return `${opens}–${closes}${closes < opens ? " (+1 day)" : ""}`;
}

export default function OpeningHoursToday({ openingHours, now }: {
  openingHours: OpeningHours;
  now: Date;
}) {
  const day = (now.getDay() + 6) % 7;
  const time = now.toTimeString().slice(0, 5);
  const today = openingHours.weekly[day as Weekday];
  const yesterday = openingHours.weekly[((day + 6) % 7) as Weekday];
  const overnight = yesterday.find(({ opens, closes }) => closes < opens && time < closes);
  const current = today.find(({ opens, closes }) =>
    (opens === "00:00" && closes === "00:00") ||
    (opens <= time && (closes < opens || time < closes)),
  );

  return (
    <Flex gap="sm" wrap="wrap" alignment={{ vertical: "center" }}>
      <Badge theme={current || overnight ? "success" : "alert"}>
        {current || overnight ? "Open" : "Closed"}
      </Badge>
      <small>
        {overnight ? `Closes at ${overnight.closes}` :
          today.length ? `Today: ${today.map(formatHours).join(", ")}` : "No hours today"}
      </small>
    </Flex>
  );
}
