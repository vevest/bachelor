/* import { getSetting } from "./localDB"; */
import type { service } from "../types/service.type";

// ------------ Get all services ---------------------
export async function getServices(lang?: string): Promise<service[]> {
  const language = "en";
  //(await getSetting("language")) ?? "en";
  console.log(import.meta.env.PUBLIC_BACKEND_BASE_URL + "/get-services");
  const response = await fetch(
    import.meta.env.PUBLIC_BACKEND_BASE_URL + "/get-services?language="     + lang,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    },
  );

  if (!response.ok)
    throw new Error(`Failed to fetch services: ${response.status}`);

  return await response.json();
}
