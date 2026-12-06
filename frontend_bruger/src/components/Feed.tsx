import { useEffect, useState } from "react";
import { getServices } from "../utils/getServices";
import ServiceCard from "./ServiceCard";
import type { ServiceResult } from "../types/service.type";

export default function Feed() {
    const [services, setServices] = useState<ServiceResult[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    // Get services from API
    useEffect(() => {
        getServices()
        .then((data) => {
            setServices(data.services);
        })
        
        .catch((error) => {
            console.error(error); 
            setError(true);
        })

        .finally(() => {
            setLoading(false);
        });
        
    }, []);

    // Display loading or error message
    if (loading) return <p>Loading services...</p>;
    if (error) return <p>Could not load services.</p>;
    if (services.length === 0) return <p>No services found.</p>;

    // Display services
    return (
        <>
        {services.map((service) => (
            <ServiceCard key={service.service_pk} service={service}/>
        ))}
        </>
    );
}

