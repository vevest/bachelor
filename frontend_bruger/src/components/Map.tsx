import { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Card, Flex, Badge } from "webcoreui/react";
import type { service } from "../types/service.type";
import { Icon, type IconOptions, type Marker as LeafletMarker } from "leaflet";
import { Marker, type MarkerProps } from "react-leaflet";
import type { PopupOptions } from "leaflet";
import { Popup } from "react-leaflet";
import IsOpen from "./IsOpen";

// Move map to selected service
function MapFocus({ selectedService }: { selectedService?: service }) {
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
  }, [selectedService, map]);
  return null;
}

export default function Map({ services }: { services: service[] }) {
  // Get selected service from URL
  const params = new URLSearchParams(window.location.search);

  // Track selected service
  const [selectedSlug, setSelectedSlug] = useState<string | null>("");

  console.log(services);
  // Find selected service in example data
  const selectedService = services.find(
    (service) => service.slug === selectedSlug,
  );

  // Change selected service
  function selectService(slug: string) {
    setSelectedSlug(slug);
  }

  return (
    <Card>
      <Card>
        <MapContainer
          center={[55.6761, 12.5683]}
          zoom={13}
          scrollWheelZoom={true}
          style={{ height: "400px", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapFocus selectedService={selectedService} />

          {services.map((service) =>
            service.service_lat && service.service_lon ? (
              <MapMarker
                key={service.service_pk}
                position={[
                  Number(service.service_lat),
                  Number(service.service_lon),
                ]}
                service={service}
                isSelected={selectedSlug === service.slug}
                onSelect={() => selectService(service.slug)}
              />
            ) : (
              false
            ),
          )}
        </MapContainer>
      </Card>

      <section className="service_list">
        <h2>Services</h2>

        {services.map((service) =>
          service.service_lat && service.service_lon ? (
            <button
              key={service.slug}
              type="button"
              onClick={() => selectService(service.slug)}
            >
              {service.service_name}
            </button>
          ) : (
            false
          ),
        )}
      </section>
    </Card>
  );
}

interface Props extends MarkerProps {
  service: service;
  isSelected: boolean;
  onSelect: () => void;
}

const iconOptions: IconOptions = {
  iconUrl: "src/assets/icons/pets.svg",
  iconSize: [35, 35],
};

const markerIcon = new Icon(iconOptions);

function MapMarker({ service, isSelected, onSelect, ...props }: Props) {
  const markerRef = useRef<LeafletMarker | null>(null);

  // Open popup when service is selected
  useEffect(() => {
    if (isSelected) {
      markerRef.current?.openPopup();
    }
  }, [isSelected]);

  return (
    <Marker
      {...props}
      ref={markerRef}
      icon={markerIcon}
      eventHandlers={{ click: onSelect }}
    >
      <MapPopup service={service} />
    </Marker>
  );
}

interface PopupProps extends PopupOptions {
  service: service;
}

function MapPopup({ service }: PopupProps) {
  return (
    <Popup>
      <Card>
        <img
          className="service_logo"
          src={service.service_logo}
          alt="{service.service_name} logo"
        />
        <Flex
          direction="row"
          alignment={{ horizontal: "between", vertical: "end" }}
        >
          <h3>{service.service_name}</h3>
          <IsOpen openingHours={service.opening_hours}></IsOpen>
        </Flex>
        <p>
          {service.service_street} {service.service_street_number}
        </p>
        <p>
          {service.service_zip} {service.service_city}
        </p>
        <a href={`/services/${service.slug}`}>See more</a>
      </Card>
    </Popup>
  );
}
