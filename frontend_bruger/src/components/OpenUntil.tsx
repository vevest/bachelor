import type { OpeningHours } from "../types/openingHours.type";
import { Badge, Flex } from "webcoreui/react";
import {
  isFullDay,
  openingHoursToday,
  getCurrentClosingTime,
  getNextOpeningTime,
} from "../utils/openingHours.utils";

export default function OpenUntil({
  openingHours,
}: {
  openingHours: OpeningHours;
}) {
  const now = new Date();
  if (openingHoursToday(openingHours, now).some(isFullDay)) {
    return <Badge>Open 24 hours</Badge>;
  }
  const closingTime = getCurrentClosingTime(openingHours, now);
  const nextOpeningTime =
    closingTime === undefined
      ? getNextOpeningTime(openingHours, now)
      : undefined;

  return (
    <Badge>
      {closingTime !== undefined
        ? `Closes at ${closingTime}`
        : nextOpeningTime !== undefined
          ? `Opens ${nextOpeningTime}`
          : "Closed"}
    </Badge>
  );
}
