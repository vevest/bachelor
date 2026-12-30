import { Grid } from "webcoreui/react";
import ServiceCard from "./ServiceCard";
import type { service } from "../types/service.type";
import { useEffect, useState } from "react";
import { getSetting } from "../utils/localDB";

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

  return (
    <Grid column={{ sm: 2, lg: 3 }} gap="default">
      {filteredServices.map((item) => (
        <ServiceCard key={item.service_pk} service={item} />
      ))}
    </Grid>
  );
}
