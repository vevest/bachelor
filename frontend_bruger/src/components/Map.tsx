import { hasLocation, serviceAddress } from "../utils/serviceAddress";
import { useEffect, useState, useRef } from "react";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import {
  Avatar,
  Button,
  Card,
  Checkbox,
  Flex,
  Grid,
  Icon,
} from "webcoreui/react";
import type { service } from "../types/service.type";
import { divIcon } from "leaflet";
import { isCurrentlyOpen } from "../utils/openingHours.utils";
import { OpenStatus } from "./IsOpen";

// Move map to selected service
function MapFocus({
  selectedService,
  selection,
}: {
  selectedService?: service;
  selection: number;
}) {
  const map = useMap();

  useEffect(() => {
    if (!selectedService) return;
    map.flyTo(
      [
        Number(selectedService.service_lat),
        Number(selectedService.service_lon),
      ],
      16,
    );
  }, [selectedService, map, selection]);
  return null;
}

export default function Map({ services }: { services: service[] }) {
  const frame = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState(0);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const locations = services
    .filter(hasLocation)
    .map((service) => ({
      service,
      open: isCurrentlyOpen(service.opening_hours, now),
    }))
    .filter(({ open }) => !onlyOpen || open);
  const [selectedSlug, selectService] = useState(() =>
    new URLSearchParams(window.location.search).get("service"),
  );
  const selected = locations.find(
    ({ service }) => service.slug === selectedSlug,
  );

  function showService(slug: string) {
    selectService(slug);
    setSelection((count) => count + 1);
  }

  useEffect(() => {
    if (selection) frame.current?.scrollIntoView({ block: "nearest" });
  }, [selection]);

  return (
    <Card>
      <Grid gap="md">
        <Checkbox
          label="Only show open services"
          checked={onlyOpen}
          onChange={(e) => setOnlyOpen(e.currentTarget.checked)}
        />
        <div
          className="service-map"
          ref={frame}
          onKeyDown={(e) => {
            if (e.key === "Escape") selectService(null);
          }}
        >
          <MapContainer
            className="service-map-canvas"
            center={[55.6761, 12.5683]}
            zoom={13}
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <MapFocus
              selectedService={selected?.service}
              selection={selection}
            />

            {locations.map(({ service, open }) => (
              <Marker
                key={service.service_pk}
                position={[
                  Number(service.service_lat),
                  Number(service.service_lon),
                ]}
                icon={open ? openIcon : closedIcon}
                title={`${service.service_name} — ${open ? "Open" : "Closed"}`}
                zIndexOffset={selected?.service === service ? 1000 : 0}
                eventHandlers={{ click: () => showService(service.slug) }}
              />
            ))}
          </MapContainer>
          {selected && (
            <MapServiceCard {...selected} onClose={() => selectService(null)} />
          )}
        </div>

        <h2>Services</h2>
        {locations.length === 0 && (
          <p role="status">
            {onlyOpen
              ? "No mapped services are open right now."
              : "No services have a location to show."}
          </p>
        )}
        <Grid
          Element="section"
          className="serviceList"
          aria-label="Services on the map"
          column={{ sm: 2, lg: 3 }}
          gap="sm"
        >
          {locations.map(({ service, open }) => (
            <ServiceListItem
              open={open}
              key={service.service_pk}
              service={service}
              isSelected={selected?.service === service}
              onSelect={() => showService(service.slug)}
            />
          ))}
        </Grid>
      </Grid>
    </Card>
  );
}

interface ServiceItemProps {
  open: boolean;
  service: service;
  isSelected: boolean;
  onSelect: () => void;
}

function markerIcon(open: boolean) {
  return divIcon({
    className: open ? "service-pin is-open" : "service-pin is-closed",
    iconSize: [32, 42],
    iconAnchor: [16, 41],
    html: `<svg viewBox="0 0 32 42" aria-hidden="true">
      <path d="M16 40C13 35 1 24 1 16a15 15 0 0 1 30 0c0 8-12 19-15 24Z"
        fill="currentColor" stroke="white" stroke-width="2"/>
      <path d="${open ? "M9 16l5 5 9-10" : "M10 16h12"}"
        fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  });
}

const openIcon = markerIcon(true);
const closedIcon = markerIcon(false);

function MapServiceCard({
  service,
  open,
  onClose,
}: {
  service: service;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Card Element="article" className="map-service-card" aria-live="polite">
      <Grid gap="sm">
        <Flex gap="sm" alignment={{ horizontal: "between", vertical: "start" }}>
          {service.service_logo && (
            <Avatar img={service.service_logo} alt="" size={40} borderless />
          )}
          <Grid gap="xs" className="service-details">
            <h3>{service.service_name}</h3>
            <small>{serviceAddress(service)}</small>
          </Grid>
          <Button
            theme="flat"
            type="button"
            aria-label="Close service details"
            onClick={onClose}
          >
            <Icon type="close" size={18} />
          </Button>
        </Flex>
        <Flex
          wrap="wrap"
          gap="sm"
          alignment={{ horizontal: "between", vertical: "center" }}
        >
          <OpenStatus open={open} />
          <Button theme="info" href={`/services/${service.slug}`}>
            View service
            <Icon type="chevron-right" size={16} />
          </Button>
        </Flex>
      </Grid>
    </Card>
  );
}

function ServiceListItem({
  service,
  open,
  isSelected,
  onSelect,
}: ServiceItemProps) {
  return (
    <Button
      theme={isSelected ? "secondary" : "outline"}
      type="button"
      className="serviceListItem"
      aria-pressed={isSelected}
      onClick={onSelect}
    >
      <Flex
        Element="span"
        direction="column"
        gap="xs"
        className="service-details"
      >
        <strong>{service.service_name}</strong>
        <small>{serviceAddress(service)}</small>
      </Flex>
      <OpenStatus open={open} />
    </Button>
  );
}
