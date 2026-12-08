import ServiceCard from "./ServiceCard";
import type { service } from "../types/service.type";

export default function Feed({ services }: { services: service[] }) {
  // Display services
  console.log(services);
  return (
    <>
      {/* services.map((service) => {
        return <ServiceCard key={service.service_pk} service={service} />;
      }) */}
    </>
  );
}
