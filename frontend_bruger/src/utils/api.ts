import { getSetting } from "./localDB";
import type {
  ServicesResponse,
  SingleServiceResponse,
} from "../types/service.type";

// ------------ Get all services ---------------------
export async function getServices(): Promise<ServicesResponse> {
    const language = (await getSetting("language")) ?? "en";

    const response = await fetch("/get-services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language })
    });

    if (!response.ok) throw new Error(`Failed to fetch services: ${response.status}`);

    return await response.json();
}
