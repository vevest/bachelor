import { Badge } from "webcoreui/react";
import type { OpeningHours } from "../types/openingHours.type";
import { isCurrentlyOpen } from "../utils/openingHours.utils";
export default function IsOpen({
  openingHours,
}: {
  openingHours: OpeningHours;
}) {
  return <OpenStatus open={isCurrentlyOpen(openingHours)} />;
}

export function OpenStatus({ open }: { open: boolean }) {

  return (
    <Badge theme={open ? "success" : "alert"}>{open ? "Open" : "Closed"}</Badge>
  );
}
