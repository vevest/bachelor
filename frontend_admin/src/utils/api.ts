/* import { getSetting } from "./localDB"; */
import type { service } from "../types/service.type";

// ------------ Get all services ---------------------
export async function getServices(lang?: string): Promise<service[]> {
  const language = "en";
  //(await getSetting("language")) ?? "en";
  console.log(import.meta.env.PUBLIC_BACKEND_BASE_URL + "/services");
  const response = await fetch(
    import.meta.env.PUBLIC_BACKEND_BASE_URL + "/services?language=" + lang,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    },
  );
  if (!response.ok) {
    throw new Error(`Failed to fetch services: ${response.status}`);
  }

  return await response.json();
}

// ------------ Update service ---------------------
export async function updateService(
  service_pk: string,
  data: Record<string, unknown>,
) {
  const response = await fetch(
    import.meta.env.PUBLIC_BACKEND_BASE_URL + "/services/" + service_pk,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(data),
    },
  );
  if (!response.ok)
    throw new Error(`Failed to update service: ${response.status}`);

  return await response.json();
}
// ------------ Get post ---------------------
export async function getPosts(service_pk: string) {
  const response = await fetch(
    import.meta.env.PUBLIC_BACKEND_BASE_URL + "/posts/" + service_pk,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    },
  );
  if (!response.ok) {
    throw new Error(`Failed to fetch services: ${response.status}`);
  }

  return await response.json();
}
// ------------ create post ---------------------
export async function createPost(
  service_pk: string,
  data: Record<string, unknown>,
) {
  const response = await fetch(
    import.meta.env.PUBLIC_BACKEND_BASE_URL + "/posts/" + service_pk,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(data),
    },
  );
  console.log(response);
  if (!response.ok)
    throw new Error(`Failed to create post: ${response.status}`);

  return response;
}
