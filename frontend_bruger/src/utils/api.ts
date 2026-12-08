/* import { getSetting } from "./localDB"; */
import type { service } from "../types/service.type";

// ------------ Get all services ---------------------
export async function getServices(): Promise<service[]> {
  const language = "en";
  //(await getSetting("language")) ?? "en";
  console.log(import.meta.env.PUBLIC_BACKEND_BASE_URL + "/get-services");
  const response = await fetch(
    import.meta.env.PUBLIC_BACKEND_BASE_URL + "/get-services",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language }),
    },
  );

  if (!response.ok)
    throw new Error(`Failed to fetch services: ${response.status}`);

  return await response.json();
}
