import { useEffect, useRef, useState } from "react";
import { Badge, Button, Card, Flex, Grid, Icon, Input } from "webcoreui/react";
import { accommodations } from "../types/accommodation.type";
import type { service } from "../types/service.type";
import ServiceCard from "./ServiceCard.sub";

function normalize(text: string) {
  return text.toLowerCase().replace(/\s+/g, "");
}

export default function FeedWrapper({ services }: { services: service[] }) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<string[]>([]);
  const [now, setNow] = useState<Date>();
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const term = normalize(query);
  const results = services.filter((item) =>
    normalize(item.service_name).includes(term) &&
    (!filters.length || item.service_accommodations.some(({ id }) => filters.includes(id))),
  );

  function toggleFilter(id: string) {
    setFilters((current) => current.includes(id)
      ? current.filter((value) => value !== id)
      : [...current, id]);
  }

  return (
    <Grid gap="default">
      <Flex wrap="wrap" alignment={{ horizontal: "between", vertical: "center" }}>
        <h1>Services</h1>
        <Badge theme="secondary" rounded aria-live="polite">
          {results.length} of {services.length} services
        </Badge>
      </Flex>
      <Card>
        <form
          ref={form}
          role="search"
          onSubmit={(e) => e.preventDefault()}
          onReset={() => {
            setQuery("");
            setFilters([]);
          }}
        >
          <Grid gap="md">
            <Input
              type="search"
              placeholder="Search by service name"
              aria-label="Search services"
              maxLength={100}
              onChange={(e) => setQuery(e.currentTarget.value)}
            >
              <Icon type="search" />
            </Input>
            <Flex wrap="wrap" gap="xs" alignment={{ vertical: "center" }}>
              {accommodations.map(({ id, label }) => (
                <Button
                  key={id}
                  type="button"
                  theme={filters.includes(id) ? "info" : "outline"}
                  aria-pressed={filters.includes(id)}
                  onClick={() => toggleFilter(id)}
                >
                  {label}
                </Button>
              ))}
              {(query || filters.length > 0) && (
                <Button type="reset" theme="flat">Clear all</Button>
              )}
            </Flex>
          </Grid>
        </form>
      </Card>

      {results.length ? (
        <Grid column={{ sm: 2, lg: 3 }} gap="default">
          {results.map((item) => (
            <ServiceCard key={item.service_pk} service={item} now={now} />
          ))}
        </Grid>
      ) : (
        <Card>
          <Grid gap="sm">
            <p role="status">{services.length ? "No services match your search or filters." : "No services available."}</p>
            {!!services.length && (
              <Button theme="outline" onClick={() => form.current?.reset()}>Show all services</Button>
            )}
          </Grid>
        </Card>
      )}
    </Grid>
  );
}
