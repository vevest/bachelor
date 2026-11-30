import SearchBar from "../components/Searchbar";
import { Card } from "webcoreui/react";
import { Grid } from "webcoreui/react";
import ServiceCard from "../components/ServiceCard";
import type { service } from "../types/service.type";
import { useState } from "react";
import ServiceFilter from "./ServiceFilter";
export default function FeedWrapper({ services }: { services: service[] }) {
  const [searchResult, setSearchResult] = useState(services);

  const onSearch = (e: any) => {
    const searchTerm = e.target.value.toLowerCase();
    setSearchResult(
      services.filter((item) => {
        return item.service_name.toLowerCase().includes(searchTerm);
      }),
    );
  };
  return (
    <Grid>
      <Card>
        <Grid>
          <SearchBar onSearch={onSearch}></SearchBar>
          <ServiceFilter></ServiceFilter>
        </Grid>
      </Card>

      {searchResult.length > 0 ? (
        searchResult.map((service) => {
          return <ServiceCard service={service}></ServiceCard>;
        })
      ) : (
        <Card>
          <p>no results :(</p>
        </Card>
      )}
    </Grid>
  );
}
