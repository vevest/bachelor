/* import { getSetting } from "./localDB"; */
import type { service } from "../types/service.type";
import type { TempPost } from "../components/PostList";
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
// ------------ Get all services ---------------------
export async function getService({
  service_slug,
  lang,
}: {
  service_slug: string;
  lang: string;
}): Promise<service> {
  console.log(
    import.meta.env.PUBLIC_BACKEND_BASE_URL + "/services/" + service_slug,
  );
  const response = await fetch(
    import.meta.env.PUBLIC_BACKEND_BASE_URL +
      "/services/" +
      service_slug +
      "?language=" +
      lang,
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
export async function getPosts(
  service_slug: string,
): Promise<Record<string, TempPost[]>> {
  const response = await fetch(
    import.meta.env.PUBLIC_BACKEND_BASE_URL + "/posts/" + service_slug,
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
  service_slug: string,
  data: Record<string, unknown>,
) {
  const response = await fetch(
    import.meta.env.PUBLIC_BACKEND_BASE_URL + "/posts/" + service_slug,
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
