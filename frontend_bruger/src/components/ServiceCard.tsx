import { accommodationIcons } from "../utils/accommodationIcons";
import { serviceAddress } from "../utils/serviceAddress";
import { Button, Card, Flex, Grid, Image } from "webcoreui/react";
import type { service } from "../types/service.type";
import OpenUntil from "./OpenUntil";

const descriptionMaxLength = 100;

function descriptionPreview(text: string) {
  if (text.length <= descriptionMaxLength) return text;

  const preview = text.slice(0, descriptionMaxLength);
  const lastSpace = preview.lastIndexOf(" ");
  return (
    (lastSpace > 0 && text[descriptionMaxLength] !== " "
      ? preview.slice(0, lastSpace)
      : preview
    ).trimEnd() + "…"
  );
}

export default function ServiceCard({ service, now }: { service: service; now: Date }) {
  const address = serviceAddress(service);
  const logo = service.service_logo?.trim();
  const description = service.service_description?.trim();

  return (
    <Card Element="article" className="feed-service-card">
      <Flex direction="column" gap="md" className="feed-card-content">
        <Grid gap="sm">
          <OpenUntil openingHours={service.opening_hours} now={now} />
          <Flex gap="sm" alignment={{ vertical: "center" }}>
            {logo && (
              <Image
                src={logo}
                alt=""
                width={48}
                height={48}
                lazy
                style={{ objectFit: "contain" }}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            )}
            <Grid gap="xs" className="service-details">
              <h2>{service.service_name}</h2>
              {description && <p>{descriptionPreview(description)}</p>}
            </Grid>
          </Flex>
          {address && <small>{address}</small>}
        </Grid>

        {service.service_accommodations.length > 0 && (
          <Flex wrap="wrap" gap="sm" alignment={{ vertical: "center" }}>
            {service.service_accommodations.map((item) => {
              const icon =
                accommodationIcons[
                  `../assets/icons/${item.accommodation_icon}`
                ];
              return icon ? (
                <Image
                  key={item.id}
                  src={icon}
                  alt={item.label}
                  title={item.label}
                  width={32}
                  height={32}
                />
              ) : (
                <small key={item.id}>{item.label}</small>
              );
            })}
          </Flex>
        )}

        <Grid column={{ xs: 2 }} gap="sm" className="feed-card-actions">
          <Button theme="info" href={`/services/${service.slug}`}>
            See more
          </Button>
          <Button theme="outline" href={`/map?service=${service.slug}`}>
            Show on map
          </Button>
        </Grid>
      </Flex>
    </Card>
  );
}
