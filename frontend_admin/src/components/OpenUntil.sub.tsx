import { useEffect, useState } from "react";
import type { OpeningHours, Weekday } from "../types/openingHours.type";
import { Badge, Flex } from "webcoreui/react";

export default function OpeningHoursToday({
  openingHours,
}: {
  openingHours: OpeningHours;
}) {
  const [todaysOpeningHours, setTodaysOpeningHours] = useState([
    { opens: "", closes: "" },
  ]);
  useEffect(() => {
    const today = new Date(Date.now());
    const weekday: Weekday = ((today.getDay() + 6) % 7) as Weekday;
    setTodaysOpeningHours(openingHours.weekly[weekday]);
  }, [openingHours]);
  return (
    <Flex>
      {todaysOpeningHours.map((hours) => {
        return (
          <Badge key={hours.opens}>
            Today: {hours.opens === "00:00" && hours.closes === "00:00"
              ? "Open 24 hours" : `${hours.opens}–${hours.closes}`}
          </Badge>
        );
      })}
    </Flex>
  );
}
