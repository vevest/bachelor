import { useEffect, useState } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import MapMarker from "./MapMarker";
import { Card } from "webcoreui/react";

import type { service } from "../types/service.type";

// Move map to selected service
function MapFocus({ selectedService }: { selectedService?: service }) {
  const map = useMap();

  useEffect(() => {
    if (!selectedService) return;
    map.flyTo(
      [
        Number(selectedService.service_lat),
        Number(selectedService.service_long),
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
    (service) => service.service_pk === selectedSlug,
  );

  // Change selected service
  function selectService(pk: string) {
    setSelectedSlug(pk);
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

          {services.map((service) => (
            <MapMarker
              key={service.service_pk}
              position={[
                Number(service.service_lat),
                Number(service.service_long),
              ]}
              service={service}
              isSelected={selectedSlug === service.service_pk}
              onSelect={() => selectService(service.service_pk)}
            />
          ))}
        </MapContainer>
      </Card>

      <section className="service_list">
        <h2>Services</h2>

        {services.map((service) => (
          <button
            key={service.service_pk}
            type="button"
            onClick={() => selectService(service.service_pk)}
          >
            {service.service_name}
          </button>
        ))}
      </section>
    </Card>
  );
}
