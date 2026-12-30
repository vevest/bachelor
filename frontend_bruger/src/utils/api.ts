/* import { getSetting } from "./localDB"; */
import type { service } from "../types/service.type";

const backendUrl = import.meta.env.SSR
  ? import.meta.env.BACKEND_BASE_URL
  : import.meta.env.PUBLIC_BACKEND_BASE_URL;

// ------------ Get all services ---------------------
export async function getServices(lang?: string): Promise<service[]> {
  const language = "en";
  //(await getSetting("language")) ?? "en";
  const response = await fetch(
    backendUrl + "/services?language="     + lang,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    },
  );

  if (!response.ok)
    throw new Error(`Failed to fetch services: ${response.status}`);

  type ServiceResponse = Omit<service, "slug"> & { service_slug: string };
  const services: ServiceResponse[] = await response.json();
  return services.map(({ service_slug, ...item }) => ({
    ...item,
    slug: service_slug,
  }));
}
