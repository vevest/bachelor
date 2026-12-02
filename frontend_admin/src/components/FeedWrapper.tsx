import SearchBar from "../components/Searchbar";
import { Card } from "webcoreui/react";
import { Grid } from "webcoreui/react";
import ServiceCard from "../components/ServiceCard";
import type { service } from "../types/service.type";
import { useEffect, useState } from "react";
import ServiceFilter from "./ServiceFilter";
export default function FeedWrapper({ services }: { services: service[] }) {
  const [searchResult, setSearchResult] = useState(services);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState(["1"]);

  const onSearch = (e: any) => {
    setSearchTerm(e.target.value.trim().toLowerCase().replaceAll(" ", ""));
  };
  const onChange = (e: any) => {
    const accommodations = Object.keys(
      Object.fromEntries(new FormData(e.currentTarget)),
    );
    setFilters(accommodations);
  };
  useEffect(() => {
    const searchResponse = services.filter((service) => {
      return service.service_name
        .trim()
        .toLowerCase()
        .replaceAll(" ", "")
        .includes(searchTerm);
    });
    const filterResponse = searchResponse.filter((service) => {
      let hasMatch = false;
      const serviceAccommodations = service.service_accommodations.map(
        (accommodation) => {
          return accommodation.id;
        },
      );
      return (
        filters.filter((filter) => {
          return serviceAccommodations.includes(filter);
        }).length > 0
      );
    });

    setSearchResult(filterResponse);
  }, [searchTerm, filters]);
  return (
    <Grid>
      <Card>
        <Grid>
          <SearchBar onSearch={onSearch}></SearchBar>
          <ServiceFilter onChange={onChange}></ServiceFilter>
        </Grid>
      </Card>

      {searchResult.length > 0 ? (
        searchResult.map((service) => {
          return (
            <ServiceCard
              service={service}
              key={service.service_slug}
            ></ServiceCard>
          );
        })
      ) : (
        <Card>
          <p>no results :(</p>
        </Card>
      )}
    </Grid>
  );
}
