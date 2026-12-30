import { Flex } from "webcoreui/react";
import type { OpeningHours } from "../types/openingHours.type";
import {
  isFullDay,
  openingHoursToday,
  getCurrentClosingTime,
  getNextOpeningTime,
} from "../utils/openingHours.utils";
import { OpenStatus } from "./IsOpen";

export default function OpenUntil({ openingHours, now = new Date() }: {
  openingHours: OpeningHours;
  now?: Date;
}) {
  const closingTime = getCurrentClosingTime(openingHours, now);
  const open = closingTime !== undefined;
  const nextOpening = open ? undefined : getNextOpeningTime(openingHours, now);

  let timing = "";
  if (openingHoursToday(openingHours, now).some(isFullDay)) {
    timing = "24 hours";
  } else if (open) {
    timing = `Closes at ${closingTime}`;
  } else if (nextOpening) {
    timing = `Opens ${nextOpening}`;
  }

  return (
    <Flex gap="sm" wrap="wrap" alignment={{ vertical: "center" }}>
      <OpenStatus open={open} />
      {timing && <small>{timing}</small>}
    </Flex>
  );
}
