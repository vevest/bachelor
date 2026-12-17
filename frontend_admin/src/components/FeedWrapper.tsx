
import ServiceCard from "./ServiceCard.sub";
import type { service } from "../types/service.type";
import { Checkbox, Collapsible, Button, Grid,Card,Icon, Input } from "webcoreui/react";
import { accommodations } from "../types/accommodation.type";
import { useEffect, useState } from "react";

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
              key={service.service_pk}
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

 function ServiceFilter({
  onChange,
}: {
  onChange: (e: any) => void;
}) {
  return (
    <Collapsible
      on={<Button>Show filters</Button>}
      off={<Button>Close</Button>}
      maxHeight="1000px"
    >
      <form onChange={onChange} onLoad={onChange}>
        <Grid>
          {accommodations.map((accommodation) => {
            return (
              <Checkbox
                label={accommodation.label}
                name={accommodation.id}
                checked={true}
                key={accommodation.id}
              ></Checkbox>
            );
          })}
        </Grid>
      </form>
    </Collapsible>
  );
}

function SearchBar({
  onSearch,
}: {
  onSearch: (e: any) => void;
}) {
  return (
    <Input onChange={onSearch}>
      <Icon type="search"></Icon>
    </Input>
  );
}