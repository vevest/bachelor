import { useId, useState } from "react";
import { Badge, Button, Card, Flex, Grid, Icon, Image } from "webcoreui/react";
import { accommodations } from "../types/accommodation.type";
import type { service } from "../types/service.type";
import OpeningHoursToday, { formatHours } from "./OpenUntil.sub";

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function ServiceCard({ service, now }: { service: service; now?: Date }) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();
  const street = [service.service_street, service.service_street_number].filter(Boolean).join(" ");
  const city = [service.service_zip, service.service_city].filter(Boolean).join(" ");
  const address = [street, city].filter(Boolean).join(", ");
  const description = service.service_description?.trim();

  return (
    <Card Element="article" className="admin-service">
      <Flex direction="column" gap="md" className="admin-service-content">
        {now && <OpeningHoursToday openingHours={service.opening_hours} now={now} />}
        <Flex gap="sm" alignment={{ vertical: "center" }}>
          {service.service_logo && (
            <Image src={service.service_logo} width={44} height={44} alt=""
              style={{ objectFit: "contain" }}
              onError={(e) => { e.currentTarget.style.display = "none"; }}
            />
          )}
          <Grid gap="xs">
            <h2>{service.service_name}</h2>
            {address && <small>{address}</small>}
          </Grid>
        </Flex>
        {description && <p className={expanded ? undefined : "service-preview"}>{description}</p>}
        {service.service_accommodations.length > 0 && (
          <Flex Element="section" wrap="wrap" gap="xs" aria-label="Accommodations">
            {service.service_accommodations.map(({ id, label }) => (
              <Badge key={id} theme="secondary" rounded>
                {label.trim() || accommodations.find((item) => item.id === id)?.label || `Accommodation ${id}`}
              </Badge>
            ))}
          </Flex>
        )}
        <div id={detailsId} hidden={!expanded}>
          <Grid gap="sm">
            <h3>Opening hours</h3>
            {Object.entries(service.opening_hours.weekly).map(([day, hours]) => (
              <Flex key={day} wrap="wrap" gap="xs" alignment={{ horizontal: "between" }}>
                <span>{weekdays[Number(day)]}</span>
                <span>{hours.map(formatHours).join(", ") || "Closed"}</span>
              </Flex>
            ))}
            {service.opening_hours_note && <p>{service.opening_hours_note}</p>}
            {(service.service_phone || service.service_email) && <h3>Contact</h3>}
            {service.service_phone && <a href={`tel:${service.service_phone}`}>{service.service_phone}</a>}
            {service.service_email && <a href={`mailto:${service.service_email}`}>{service.service_email}</a>}
          </Grid>
        </div>
        <Button
          className="service-toggle"
          theme="outline"
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show less" : "See more"}
          <Icon type={expanded ? "chevron-up" : "chevron-down"} size={16} />
        </Button>
      </Flex>
    </Card>
  );
}
