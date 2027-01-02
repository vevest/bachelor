import type { service } from "../types/service.type";

export function serviceAddress(service: service) {
  const street = [service.service_street, service.service_street_number]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");
  const city = [service.service_zip, service.service_city]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");

  return [street, city].filter(Boolean).join(", ");
}

export function hasLocation(service: service) {
  const lat = Number(service.service_lat);
  const lon = Number(service.service_lon);
  return (
    Boolean(service.service_lat?.trim() && service.service_lon?.trim()) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lon) <= 180 &&
    (lat !== 0 || lon !== 0)
  );
}

export function addressToGoogleMaps(service: service) {
  const street = service.service_street.trim();
  const streetNumber = service.service_street_number.trim();
  const zip = service.service_zip.trim();
  const city = service.service_city.trim();
  if (!street || !streetNumber || !zip || !city) {
    return;
  }
  const directionsURL = new URL(
    `https://www.google.com/maps/dir//${street}+${streetNumber},${zip}+${city}`,
  );
  return directionsURL.href;
}
