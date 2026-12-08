import ServiceCard from "./ServiceCard";
import type { service } from "../types/service.type";
import { useEffect, useState } from "react";
import { getSetting } from "../utils/localDB";

export default function Feed({ services }: { services: service[] }) {
  // Display services
  console.log(services);
  const [isloading, setIsloading] = useState(true);
  const [filteredServices, setFilteredServices] = useState<service[]>([]);
  useEffect(() => {
    const filters = async () => {
      const accommodationSettings = await getSetting("accommodations");
      setFilteredServices(
        services.filter((service) => {
          return service.service_accommodations
            .map((acc) => acc.accommodation_pk)
            .some((i) => new Set(accommodationSettings).has(i));
        }),
      );
      console.log(
        services.filter((service) => {
          return service.service_accommodations
            .map((acc) => acc.accommodation_pk)
            .some((i) => new Set(accommodationSettings).has(i));
        }),
      );
    };
    if (filteredServices.length == 0) {
      filters();
    }
    if (filteredServices?.length != 0) {
      setIsloading(false);
    }
  }, []);

  return (
    <>
      {isloading ? <p>...loading</p> : false}
      {filteredServices
        ? filteredServices.map((service) => {
            return <ServiceCard key={service.service_pk} service={service} />;
          })
        : false}
    </>
  );
}
