import { getSetting } from "./localDB";
import type { ServicesResponse, SingleServiceResponse } from "../types/service.type";


// ------------ Get filtered services ---------------------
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


 // Get single service
export async function getSingleService(service_pk: string): Promise<SingleServiceResponse> {
    const language = (await getSetting("language")) ?? "en";
    const response = await fetch(`/get-single-service/${service_pk}?language=${language}`, 
        {
            method: "GET",
        }
    );

    if (!response.ok) {
        throw new Error(`Failed to fetch single service: ${response.status}`);
    }
    return await response.json();
}
