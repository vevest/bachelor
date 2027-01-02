import { Grid } from "webcoreui/react";
import ServiceCard from "./ServiceCard";
import type { service } from "../types/service.type";
import { useEffect, useState } from "react";
import { getSetting } from "../utils/localDB";
import { isCurrentlyOpen } from "../utils/openingHours.utils";

export default function Feed({ services }: { services: service[] }) {
  const [preferences, setPreferences] = useState<string[] | null>(null);

  useEffect(() => {
    getSetting("accommodations")
      .then((ids) => setPreferences(ids ?? []))
      .catch(() => setPreferences([]));
  }, []);

  if (preferences === null) return <p role="status">Loading services…</p>;

  const selected = new Set(preferences);
  const filteredServices = selected.size === 0
    ? services
    : services.filter((item) =>
        item.service_accommodations.some(({ id }) => selected.has(id)),
      );

  if (!filteredServices.length) {
    return <p role="status">No services match your preferences.</p>;
  }

  const now = new Date();
  const open: service[] = [];
  const closed: service[] = [];
  for (const item of filteredServices) {
    const group = isCurrentlyOpen(item.opening_hours, now) ? open : closed;
    group.push(item);
  }

  return (
    <Grid column={{ sm: 2, lg: 3 }} gap="default">
      {open.concat(closed).map((item) => (
        <ServiceCard key={item.service_pk} service={item} now={now} />
      ))}
    </Grid>
  );
}
