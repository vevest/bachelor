import { Badge } from "webcoreui/react";
import type { OpeningHours } from "../types/openingHours.type";
import { isCurrentlyOpen } from "../utils/openingHours.utils";
export default function IsOpen({
  openingHours,
}: {
  openingHours: OpeningHours;
}) {
  const open = isCurrentlyOpen(openingHours);

  return (
    <Badge theme={open ? "success" : "alert"}>{open ? "Open" : "Closed"}</Badge>
  );
}
