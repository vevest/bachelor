import { Button, Card, Flex, Grid, List } from "webcoreui/react";
import type { service } from "../types/service.type";
import OpeningHoursToday from "./OpenUntil";

export default function ServiceCard({ service }: { service: service }) {
  const address = `${service.service_street} ${service.service_street_number}, ${service.service_zip} ${service.service_city}`;
  const list = [
    {
      items: [
        { name: service.service_phone, icon: "" },
        { name: service.service_email, icon: "" },
        { name: address, icon: "" },
      ],
    },
  ];
  return (
    <Card>
      <Grid>
        <Card>
          <OpeningHoursToday
            openingHours={service.opening_hours}
          ></OpeningHoursToday>
        </Card>
        <h2>{service.service_name}</h2>
        <Grid>
          <Grid>
            <Card>
              <p>{service.service_description}</p>
            </Card>
            <Card></Card>
          </Grid>

          <List itemGroups={list}></List>
        </Grid>
        <Button>See more</Button>
      </Grid>
    </Card>
  );
}
