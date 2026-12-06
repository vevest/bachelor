import { getSetting } from "./localDB";
import type { ServicesResponse } from "../types/service.type";

export async function getServices(): Promise<ServicesResponse> {
  // Get saved preferences
  const language = (await getSetting("language")) ?? "en";
  const accommodations = (await getSetting("accommodations")) ?? {};

  // Get IDs of selected accommodations
  const selectedAccommodations = Object.entries(accommodations)
    .filter(([_, checked]) => checked)
    .map(([id]) => id);

  const response = await fetch("/get-services", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      language,
      accommodations: selectedAccommodations,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch services: ${response.status}`);
  }

  return (await response.json()) as ServicesResponse;
}