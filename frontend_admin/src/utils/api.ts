/* import { getSetting } from "./localDB"; */
import type { service } from "../types/service.type";
import type { Post } from "../components/PostList";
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
// ------------ Get logged-in user's service ---------------------
export async function getAccountService(
  session?: string,
): Promise<service | null | "unauthorized"> {
  if (!session) return "unauthorized";

  const response = await fetch(
    import.meta.env.PUBLIC_BACKEND_BASE_URL + "/account/service?language=en",
    {
      headers: { Cookie: `session=${encodeURIComponent(session)}` },
      signal: AbortSignal.timeout(5000),
    },
  );
  if (response.status === 401) return "unauthorized";
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Could not load your service");

  return response.json();
}

// ------------ Update service ---------------------
export async function updateService(
  service_slug: string,
  data: Record<string, unknown>,
): Promise<{ service_slug: string }> {
  const response = await fetch(
    import.meta.env.PUBLIC_BACKEND_BASE_URL + "/services/" + encodeURIComponent(service_slug),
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
): Promise<{ posts: Post[] }> {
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
  data: Pick<Post, "post_title" | "post_content">,
): Promise<{ post_pk: string }> {
  const response = await fetch(
    import.meta.env.PUBLIC_BACKEND_BASE_URL + "/posts/" + service_slug,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(data),
    },
  );
  if (!response.ok)
    throw new Error(`Failed to create post: ${response.status}`);

  return response.json();
}
// ------------ Update post ---------------------
export async function updatePost(
  post_pk: string,
  data: Pick<Post, "post_title" | "post_content">,
) {
  const response = await fetch(
    import.meta.env.PUBLIC_BACKEND_BASE_URL + "/posts/" + post_pk,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(data),
    },
  );
  if (!response.ok) throw new Error(`Failed to update post: ${response.status}`);

  return response;
}
// ------------ Delete post ---------------------
export async function deletePost(post_pk: string) {
  const response = await fetch(
    import.meta.env.PUBLIC_BACKEND_BASE_URL + "/posts/" + post_pk,
    {
      method: "DELETE",
      credentials: "include",
    },
  );
  if (!response.ok) throw new Error(`Failed to delete post: ${response.status}`);

  return response;
}
